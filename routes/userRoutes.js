const express=require("express");
const UserModel = require("../models/userModel");
var jwt = require('jsonwebtoken');
let passport=require("passport")
let GitHubStrategy=require("passport-github2")
const bcrypt = require("bcryptjs")
require("dotenv").config();



const saltRounds = 9;





let UserRouter=express.Router()


UserRouter.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    // hash the raw password
    bcrypt.hash(password, saltRounds, async function (err, hash) {
      // Store hash in your password DB.
      if (err) {
        res.status(500).json({ message: "Something went wrong" });
      } else {
        // hash generated
        console.log("rawpassword->", password,"hashed password-->",hash);
        // store this password in DB along with other userdata

        await UserModel.create({ username, email, password: hash });
        res.status(201).json({ message: "Signup Sucess" });
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Something went wrong" });
  }
});



UserRouter.post("/login", async (req, res) => {
  /// email and password
  try {
    /// check whether user is present,
   const { email, password } = req.body;
   let user = await UserModel.findOne({ email });  
    
    if (!user) {
      /// if no, send res as signup
      res.status(404).json({ message: "User Not Found, Please Signup" });
    } else {
      /// user found
      // if yes, comapare the password
      let hash = user.password; /// hashed - stored password from DB
      bcrypt.compare(password, hash).then(function (result) {
        // result == true
        ///console.log(result);
        if (result == true) {
          // if comparision true, then login success
          /// generate jwt and send along with the response

          var token = jwt.sign({userId: user._id},"shhhhh");
        //   var token = jwt.sign({ foo: 'bar' }, 'shhhhh');


          console.log(token)
          res.status(200).json({ message: "Login Sucesss",token });
        } else {
          /// else wrong password
          res.status(403).json({ message: "Wrong Password" });
        }
      });
    }
  } catch (err) {
    res.status(500).json({ message: "Something went wrong" });
  }
});



// git Auth
// console.log(process.env.GITHUB_CLIENT_ID)

passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL:process.env.CALLBACK_URL
  },
  function(accessToken, refreshToken, profile, done) {
   
    console.log("Profile From Github",profile)
    return done(null ,profile)

  }
));


//calls github
UserRouter.get('/auth/github',
  passport.authenticate('github', {   scope: [ 'user:email' ] }));

UserRouter.get('/auth/github/callback', 
  passport.authenticate('github', { session:false,failureRedirect: '/login' }),
  function(req, res) {
    // Successful authentication, redirect home.
    // res.redirect('/');
    res.json({message:"Login Succes"})
  });

 

module.exports = UserRouter;