const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");

const authentication = async (req, res, next) => {
  try {
    // // 1. Get token from headers
     const authHeader = req.headers.api_key;
          
     if(authHeader !== process.env.APP_API_KEY){
       return res.status(401).json({
        success: false,
        message: "Invalid or missing api_key",
      });
     }
     
    // if (!authHeader || !authHeader.startsWith("Bearer ")) {
    //   return res.status(401).json({
    //     success: false,
    //     message: "No token provided. authentication failed.",
    //   });
    // }

    // // 2. Extract token
    // const token = authHeader.split(" ")[1];

    // 3. Verify token
    // const decoded = jwt.verify(token, process.env.JWT_KEY);

    // if (!decoded) {
    //   return res.status(401).json({
    //     success: false,
    //     message: "Invalid or expired token",
    //   });
    // }
    //4. user 
    // const user = await userModel.findById(decoded.id)

    // if (!user) {
    //   return res.status(401).json({
    //     success: false,
    //     message: "Invalid or expired token",
    //   });
    // }

    // 4. Attach user info to request
    // const {password:_, ...userWithoutPassword} = user.toObject()

    
    req.user = {
        name: "Piyush Singh Gaharwar",
        phone: "1234567897",
        _id: "68de03f8ce3b85fa4f547c80",
    };

    // 5. Continue
    next();
  } catch (err) {
    console.error("Auth error:", err.message);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

module.exports = authentication;
