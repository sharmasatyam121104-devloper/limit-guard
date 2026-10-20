import { z } from 'zod'

export const signupDtoSchema = z.object({
    fullname: z.string().min(1, "fullname is required."),
    email: z.email("Enter a valid email."),
    password: z.string().min(8, "Password must be at least 8 characters long").max(72, "Password must not exceed 72 characters")
}).strict()

export const loginDtoSchema = z.object({
    email: z.email("Enter a valid email"),
    password: z.string().min(1, "Password is required")
}).strict()

export const updateProfileDtoSchema = z.preprocess(
  (value) => value ?? {},
  z.object({
    fullname: z.string().min(1, "fullname cannot be empty").optional(),
    profile_image_url: z.url("profile_image_url must be a valid URL").optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.fullname !== undefined ||
      data.profile_image_url !== undefined,
    {
      message: "At least one field is required to update profile.",
    }
  )
);


export const rotateTokenCookiesSchema = z.object({
  refresh_token: z.string().min(1, "Refresh token is required."),
}).strict();



export type SignupDto = z.infer<typeof signupDtoSchema>
export type LoginDto = z.infer<typeof loginDtoSchema>
export type updateProfileDto = z.infer<typeof updateProfileDtoSchema>
export type RotateTokenDto = z.infer<typeof rotateTokenCookiesSchema>;
