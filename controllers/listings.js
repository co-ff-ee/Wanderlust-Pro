const Listing = require("../models/listing");

const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const geocodingClient = mbxGeocoding({ accessToken: process.env.MAP_TOKEN });

const { GoogleGenAI } = require("@google/genai");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// 1. GET ALL LISTINGS — now supports optional ?category=&country=&minPrice=&maxPrice=
module.exports.index = async (req, res) => {
  try {
    const { category, country, minPrice, maxPrice } = req.query;
    let filter = {};

    if (category) filter.category = category;
    if (country) filter.country = country;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const allListings = await Listing.find(filter);
    res.status(200).json({ success: true, data: allListings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// 2. AI SEARCH
module.exports.aiSearch = async (req, res) => {
  try {
    const { prompt } = req.body;

    const instruction = `
You are a search-query assistant for a villa booking platform called Wanderlust.
Extract search filters from this user query: "${prompt}"

Rules:
- Only include a key if the user actually mentioned it or clearly implied it. Omit anything not stated.
- "title": ONLY set this if the user names a SPECIFIC villa, e.g. "Azure Horizon" or "Lakeside Serenity".
  Do NOT put generic descriptive phrases, feature lists, or the full query here.
  If no specific villa name is mentioned, omit "title" entirely.
- "location": city, state, or country, if mentioned.
- "category": infer from context (e.g. "in the woods" -> "Forest", "by a lake" -> "Lakefront", "ski trip" -> "Ski-in/out").
- "maxPrice": maximum budget per night, if mentioned.
- "maxGuests": number of people/guests, if mentioned.
- "amenities": only from the allowed list, based on what's mentioned.

Example: for "a lakefront place for 5 guests with a kitchen, under 10000", the correct output
has NO "title" key at all — only category, maxGuests, amenities (if any), and maxPrice.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: instruction,
      config: {
        responseMimeType: "application/json",
        thinkingConfig: {
          thinkingLevel: "low",
        },
        responseSchema: {
          type: "object",
          properties: {
            title: {
              type: "string",
              description:
                "Only a specific villa name if explicitly mentioned. Never a generic phrase or the full query.",
            },
            location: {
              type: "string",
              description: "City, state, or country if mentioned.",
            },
            category: {
              type: "string",
              enum: [
                "Beachfront",
                "Mountain",
                "City",
                "Lakefront",
                "Cabin",
                "Ski-in/out",
                "Countryside",
                "Forest",
                "Desert",
                "Mansion",
              ],
            },
            maxPrice: { type: "number" },
            maxGuests: { type: "number" },
            amenities: {
              type: "array",
              items: {
                type: "string",
                enum: [
                  "WiFi",
                  "Pool",
                  "Air Conditioning",
                  "Kitchen",
                  "Free Parking",
                  "Hot Tub",
                ],
              },
            },
          },
        },
      },
    });

    const searchParams = JSON.parse(response.text);

    if (
      searchParams.title &&
      searchParams.title.trim().split(/\s+/).length > 5
    ) {
      console.warn(
        "Ignoring implausible AI title extraction:",
        searchParams.title,
      );
      delete searchParams.title;
    }

    let dbQuery = {};
    if (searchParams.title || searchParams.location) {
      dbQuery.$or = [];
      if (searchParams.title) {
        dbQuery.$or.push({
          title: { $regex: searchParams.title, $options: "i" },
        });
      }
      if (searchParams.location) {
        dbQuery.$or.push({
          location: { $regex: searchParams.location, $options: "i" },
        });
        dbQuery.$or.push({
          country: { $regex: searchParams.location, $options: "i" },
        });
      }
    }
    if (searchParams.category) dbQuery.category = searchParams.category;
    if (searchParams.maxPrice)
      dbQuery.price = { $lte: Number(searchParams.maxPrice) };
    if (searchParams.maxGuests)
      dbQuery.maxGuests = { $gte: Number(searchParams.maxGuests) };
    if (searchParams.amenities && searchParams.amenities.length > 0) {
      dbQuery.amenities = { $all: searchParams.amenities };
    }

    const matchingListings = await Listing.find(dbQuery);

    res
      .status(200)
      .json({ success: true, data: matchingListings, aiParsed: searchParams });
  } catch (err) {
    console.error("AI Search Error:", err);
    res.status(500).json({ error: "Search failed" });
  }
};

// 3. AI REVIEW SUMMARY
module.exports.summarizeReviews = async (req, res) => {
  try {
    const { id } = req.params;
    const listing = await Listing.findById(id).populate("reviews");

    if (!listing) {
      return res
        .status(404)
        .json({ success: false, error: "Listing not found" });
    }
    if (!listing.reviews || listing.reviews.length === 0) {
      return res
        .status(200)
        .json({ success: true, summary: "No reviews yet for this stay." });
    }

    const reviewText = listing.reviews
      .map((r, i) => `Review ${i + 1} (${r.rating}/5 stars): ${r.comment}`)
      .join("\n");

    const instruction = `
You are summarizing guest reviews for a villa listing called "${listing.title}".
Here are the reviews:
${reviewText}

Write a short, honest 3-4 sentence summary highlighting recurring themes, both positive
and negative if present. Do not invent details that aren't in the reviews. Describe the
overall sentiment in words rather than citing star ratings as numbers.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: instruction,
      config: {
        thinkingConfig: { thinkingLevel: "low" },
      },
    });

    res.status(200).json({ success: true, summary: response.text.trim() });
  } catch (err) {
    console.error("Review Summary Error:", err);
    res
      .status(500)
      .json({
        success: false,
        error: "Could not summarize reviews right now.",
      });
  }
};

module.exports.showListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate("owner")
      .populate({
        path: "reviews",
        populate: { path: "author" },
      });

    if (!listing) {
      return res
        .status(404)
        .json({ success: false, error: "Listing not found" });
    }

    res.status(200).json({ success: true, data: listing });
  } catch (err) {
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
};

module.exports.createListing = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      location,
      country,
      maxGuests,
      category,
    } = req.body;

    let amenitiesArray = [];
    if (req.body.amenities) {
      try {
        amenitiesArray = JSON.parse(req.body.amenities);
      } catch (e) {
        console.error("Failed to parse amenities:", e);
        amenitiesArray = [];
      }
    }

    let geometry = { type: "Point", coordinates: [0, 0] };
    try {
      let geoData = await geocodingClient
        .forwardGeocode({ query: `${location}, ${country}`, limit: 1 })
        .send();
      if (geoData.body.features.length > 0) {
        geometry.coordinates = geoData.body.features[0].geometry.coordinates;
      }
    } catch (geoErr) {
      console.error("Geocoding failed, using default coordinates:", geoErr);
    }

    const newListing = new Listing({
      title,
      description,
      price,
      location,
      country,
      maxGuests: Number(maxGuests),
      category,
      amenities: amenitiesArray,
      owner: req.user._id,
      geometry: geometry,
      image: { url: req.file.path, filename: req.file.filename },
    });

    await newListing.save();

    res
      .status(201)
      .json({
        success: true,
        message: "Villa created successfully with new features!",
      });
  } catch (err) {
    console.error("Create Listing Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports.updateListing = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      price,
      location,
      country,
      maxGuests,
      category,
    } = req.body;

    let amenitiesArray = [];
    if (req.body.amenities) {
      try {
        amenitiesArray = JSON.parse(req.body.amenities);
      } catch (e) {
        console.error("Failed to parse amenities:", e);
        amenitiesArray = [];
      }
    }

    let geometry = { type: "Point", coordinates: [0, 0] };
    try {
      let geoData = await geocodingClient
        .forwardGeocode({ query: `${location}, ${country}`, limit: 1 })
        .send();
      if (geoData.body.features.length > 0) {
        geometry.coordinates = geoData.body.features[0].geometry.coordinates;
      }
    } catch (geoErr) {
      console.error("Geocoding failed during update:", geoErr);
    }

    const updateData = {
      title,
      description,
      price,
      location,
      country,
      maxGuests: Number(maxGuests),
      category,
      amenities: amenitiesArray,
      geometry: geometry,
    };

    if (req.file) {
      updateData.image = { url: req.file.path, filename: req.file.filename };
    }

    const updatedListing = await Listing.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: updatedListing });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports.destroyListing = async (req, res) => {
  try {
    const { id } = req.params;
    await Listing.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: "Listing deleted!" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports.getUserListings = async (req, res) => {
  try {
    const userListings = await Listing.find({ owner: req.user._id });
    res.status(200).json({ success: true, data: userListings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
