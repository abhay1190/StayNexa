const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const maptoken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: maptoken });

function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports.index = async (req, res) => {
    const search = String(req.query.q || '').trim();
    const Filter = String(req.query.category || '').trim();
    const searchWords = search.split(/[\s,]+/).filter(Boolean).slice(0, 5);
    if (searchWords.length === 0) {
        if (Filter) {
            const allListings = await Listing.find({ category: Filter });
            if (allListings.length === 0) {
                req.flash("error", `No listings found for "${Filter}"`);
                return res.redirect("/listings");
            }
            return res.render("listings/index.ejs", { allListings, activeCategory: Filter });
        }
    }

    const searchFilter = {
        $and: searchWords.map((searchWord) => {
            const safe = escapeRegex(searchWord);
            return {
                $or: [
                    { location: { $regex: safe, $options: "i" } },
                    { country: { $regex: safe, $options: "i" } },
                ],
            };
        }),
    };

    const allListings = await Listing.find(searchFilter);

    if (allListings.length === 0) {
        req.flash("error", `No listings found for "${search}"`);
        return res.redirect("/listings");
    }
    res.render("listings/index.ejs", { allListings, activeCategory: Filter });
}

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
}

module.exports.showListings = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id).populate({ path: "reviews", populate: { path: "author" }, }).populate("owner");
    if (!listing) {
        req.flash("error", "Listing you are requested for does not exists!");
        res.redirect("/listings");
    } else {
        res.render("listings/show.ejs", { listing });
    }
}

module.exports.createListing = async (req, res, next) => {
    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1
    })
        .send()

    let url = req.file.url;
    let filename = req.file.public_id;
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url, filename };
    newListing.geometry = response.body.features[0].geometry;
    newListing.category = req.body.listing.category;
    let savedListing = await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
}

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you are requested for does not exists!");
        res.redirect("/listings");
    } else {
        let originalImageUrl = listing.image.url;
        originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_300,w_350");
        res.render("listings/edit.ejs", { listing, originalImageUrl });
    }
}

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    if (typeof req.file !== "undefined") {
        let url = req.file.url;
        let filename = req.file.public_id;
        listing.image = { url, filename };
        await listing.save();
    }
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
}

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
}
