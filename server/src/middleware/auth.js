const jwt = require('jsonwebtoken');
require("dotenv").config();

const authenticateToken = async (req,res, next) =>{
    const token = req.headers.authorization.split(' ')[1];
    if (!token){
        return res.status(401).json({error:"Access Token Required"})
    }
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        next();
    }catch (error){
        return res.status(403).json({error:"Invalid or expired token"})
    }
}

module.exports = authenticateToken;
