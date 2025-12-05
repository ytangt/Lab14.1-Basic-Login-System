const User = require("../models/User");
const jwt = require('jsonwebtoken');

const secret = process.env.JWT_SECRET;
const expiration = '2h'; // Token will be valid for 2 hours

async function getAllUsers(req, res) {
  console.log(req.user);

  if (!req.user) {
    return res.status(401).json({ message: 'You must be logged in to see this!' });
  }
  
  const users = await User.find({});
  res.json(users);
}

function getUserById(req, res) {
  res.send(`Data for user: ${req.params.id}`);
}


/**
 * Register New User
 */
async function registerUser(req, res) {
  try {
    // check if user exists
    const dbUser = await User.findOne({ email: req.body.email });

    if (dbUser) {
      return res.status(400).json({ message: "User already exist." });
    }

    // Create new user
    const user = await User.create(req.body);
    const { password, ...cleanUser } = user.toObject();

    res.status(201).json(cleanUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
}


/**
 * Login User
 */
async function loginUser(req, res) {
  try {
    const { email, password } = req.body;

    // Check if user doesn't exist
    const dbUser = await User.findOne({ email: email });

    if (!dbUser) {
      return res.status(400).json({ message: "Incorrect email or password." });
    }

    const passwordMatched = await dbUser.isCorrectPassword(password);

    if (!passwordMatched) {
      return res.status(400).json({ message: "Incorrect email or password." });
    }


    // Create Token
    const token = jwt.sign({data: payload}, secret, {expiresIn: expiration});
    const { password: pw, ...cleanUser } = dbUser.toObject();

    res.json({ token, user: cleanUser });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
}

module.exports = {
  getAllUsers,
  getUserById,
  registerUser,
  loginUser,
};