if (process.env.NODE_ENV !== "production") {
    const path = require("path");
    require('dotenv').config({ path: path.join(__dirname, ".env") });
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");

const methodOverride=require("method-override");
const session= require("express-session");
const MongoStore = require('connect-mongo').default;
const flash= require("connect-flash");
const passport= require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const Listing = require("./models/listing.js"); 
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema,reviewSchema} = require("./schema.js");
const Review = require("./models/review.js");

const listingRouter= require("./router/listing.js");
const reviewRouter= require("./router/review.js");
const userRouter= require("./router/user.js");

//const MONGO_URL = "mongodb://127.0.0.1:27017/project";
const dbUrl = process.env.ATLASDB_URL;

async function main() {
    await mongoose.connect(dbUrl);
}

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

  app.set("view engine","ejs");
  app.set("views",path.join(__dirname,"views"));
  app.use(express.urlencoded({extended:true}));
  app.use(methodOverride("_method"));
  app.engine('ejs', ejsMate);
  app.use(express.static(path.join(__dirname,"/public")));

  const store= MongoStore.create({
  mongoUrl: dbUrl,
  crypto: {
    secret: "mysupersecretcode", 
  },
  touchafter: 24*3600,
})

store.on("error", () =>{
 console.log("ERROR in MongoStore session store", err);
});

  const sessionOptions = {
  store,
  secret: "mysupersecretcode",
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};

  /*app.get("/", (req, res) => {
    res.send("Hi, I am root");
});
*/
 
app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next) => {
res.locals.success= req.flash("success");
res.locals.error= req.flash("error");
res.locals.currUser = req.user;
res.locals.currPath = req.path;
next();
});

app.use("/listings",listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/",userRouter);
  
app.get("/", (req, res) => {
    res.redirect("/listings");
});


app.all(/.*/,(req,res,next) =>{
 next(new ExpressError(404,"Page Not Found!"));
});

app.use((err,req,res,next) =>{
 let {statusCode=500, message="Something went wrong!"}=err; 
 res.status(statusCode).render("error.ejs",{message});
});  

app.listen(8080, () => {
    console.log("server is listening to port 8080");
});
