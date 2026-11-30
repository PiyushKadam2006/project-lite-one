import mongoose from 'mongoose'

const commentScehma = new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User is required"],
    },
    post:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "posts",
        required: [true, "Post is required"],
    },
    content:{   
        type: String,
        // required: [true, "Content is required"],
        trim: true,
        maxlength: [1000, 'Content cant exceed 1000 characters']
    },
    parentComment:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "comments",
        default: null
    }
},{
    timestamps: true
})
const commentModel = mongoose.model("comments", commentScehma)
export default commentModel