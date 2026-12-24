const express = require("express");
const router =  express.Router();

const wrapAsync = require("../utils/wrapAsync.js");

const Listing = require("../models/listing.js"); 
const {isLoggedIn,isOwner,validateListing} = require("../middleware.js");

const listingController = require("../controllers/listing.js");
const multer  = require('multer')

const {storage} = require("../cloudConfig.js");
const upload = multer({ storage });


 //INDEX ROUTEa
  router.get("/", wrapAsync(listingController.index));

 //NEW route
    router.get("/new", isLoggedIn, listingController.renderNewForm);  

 //SHOW route 
    router.get("/:id", wrapAsync(listingController.showListing));

 //CREATE route 
      router.post("/", 
         isLoggedIn,
         upload.single("listing[image]"),
         validateListing, 
      wrapAsync(listingController.createListing)
   ); 
 //EDIT route
    router.get("/:id/edit",isLoggedIn, isOwner, validateListing, wrapAsync(listingController.renderEditForm));

 //UPDATE route
    router.put("/:id", isLoggedIn, isOwner, upload.single("listing[image]"), validateListing, wrapAsync(listingController.updateListing));

 //DELETE route
    router.delete("/:id", isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));
   
   
module.exports = router;