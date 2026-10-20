import { NextFunction, Request, Response } from "express"
import { ZodType } from "zod"

const dtoMiddleware = (schema: ZodType)=>(req: Request, res: Response, next: NextFunction)=>{
    const result = schema.safeParse(req.body)
   
    if(!result.success) {
        res.status(400).json({message: "Validation failed", errors: result.error.format()})
        return
    }

    req.body = result.data
    next()
}

export default dtoMiddleware;
