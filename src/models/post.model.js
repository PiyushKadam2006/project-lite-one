import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",//i made bahut badi mistake here i was writing "user" instead of "User" and it was giving me error that user is not defined
    required: [true, "User is required"], },
    media: [
      {
        url: { type: String, required: [true, "media url is required"] },
        mediaType: {
          type: String,
          enum: ["image", "video"],
          required: [true, "media type is required"],
        },
      },
    ],
    caption:{
        type : String ,
        trim: true,
        maxlength: [2000, 'cpation cant exceed 2000 charachters ']
    }
 
});

const postModel = mongoose.model("posts",postSchema)

export default postModel
