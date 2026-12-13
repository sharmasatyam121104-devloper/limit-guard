import jwt from "jsonwebtoken"
import dotenv from "dotenv"
dotenv.config()

const accessTokenExpireTime = process.env.ACCESS_TOKEN_EXPIRES
if(!accessTokenExpireTime){
    throw new Error("ACCESS_TOKEN_EXPIRES variable missing in .env file")
}

const accessTokenSecret = process.env.ACCESS_SECRET
if(!accessTokenSecret){
    throw new Error("ACCESS_SECRET variable missing in .env file")
}

// .env stores milliseconds (e.g. 900000) for cookie maxAge;
// jsonwebtoken's numeric expiresIn is in seconds, so convert.
const accessTokenExpirySeconds = Math.max(1, Math.floor(Number(accessTokenExpireTime) / 1000))

const genrateAccessToken = (id: string, email: string, role: string= "USER") => {
    return jwt.sign({id, email, role}, accessTokenSecret, {expiresIn: accessTokenExpirySeconds})
}

export default genrateAccessToken
