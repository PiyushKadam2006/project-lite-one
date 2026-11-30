import postModel from "../models/post.model.js";
import userModel from "../models/user.model.js";
import commentModel from "../models/comment.model.js";
import likeModel from "../models/like.model.js";

export const createPost = async (req, res) => {
  const user = req.user;
  const caption = req.body.caption;
  const files = req.files;

  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (!files || files.length === 0) {
    return res.status(400).json({ message: "No files uploaded" });
  }
  // Process the files and create the
  // post
  console.log("Files uploaded:", files);
  console.log("caption:", caption);

  const media = files.map((file) => {
    return {
      url: "/uploads/" + file.filename,
      mediaType: file.mimetype.startsWith("image/") ? "image" : "video",
    };
  });

  const post = await postModel.create({
    user: user.id,
    caption: caption,
    media: media,
  });

  res.status(201).json({ message: "post created sucessfully", data: { post } });
};

/** 
 * Get all posts of the authenticated user
 * @route GET /api/posts
 * @description Get all posts of the authenticated user
 * @access Private
 
*/

export const getPosts = async (req, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const post = await postModel.find({ user: user.id });
  res
    .status(200)
    .json({ message: "posts fetched successfully", data: { post } });
};

export const getUserPosts = async (req, res) => {
  const userId = req.params.userId;
  if (!userId) {
    return res.status(400).json({ message: "userId is required" });
  }
  const post = await postModel
    .find({ user: userId })
    .populate("user", "username email");
  if (!post) {
    return res.status(404).json({ message: "No posts found for this user" });
  }
  res
    .status(200)
    .json({ message: "posts fetched successfully", data: { post } });
};

/**
 * Add a comment to a post
 * @route POST /api/posts/comment/:postId
 * @description Add a comment to a post
 * @access Private
 */
export const addComment = async (req, res) => {
  const user = req.user;
  const postId = req.params.postId;
  const content = req.body.content;
  const parentCommentId = req.body.parentCommentId || null;

  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (!postId) {
    return res.status(400).json({ message: "postId is required" });
  }

  if (!content) {
    return res.status(400).json({ message: "Content is required" });
  }

  const post = await postModel.findById(postId);
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const comment = await commentModel.create({
    user: user.id,
    post: postId,
    content: content,
    parentComment: parentCommentId,
  });

  res
    .status(201)
    .json({ message: "comment created successfully", data: { comment } });
};
/**
 * Add a reply to a comment
 * @route POST /api/posts/comment/:postId/reply/:commentId
 * @description Add a reply to a comment
 * @access Private
 */
export const addCommentReply = async (req, res) => {
  const { content } = req.body;

  const user = req.user;
  const postId = req.params.postId;
  const parentCommentId = req.params.commentId;

  const post = await postModel.findById(postId);
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const parentComment = await commentModel.findOne({
    _id: parentCommentId,
    post: postId,
  });
  if (!parentComment) {
    return res.status(404).json({ message: "Parent comment not found" });
  }

  if (!parentComment) {
    return res.status(400).json({ message: "parentCommentId is required" });
  }

  const comment = await commentModel.create({
    user: user.id,
    post: postId,
    content: content,
    parentComment: parentCommentId,
  });

  res
    .status(201)
    .json({ message: "comment created successfully", data: { comment } });
};

/**
 * Get all comments for a post
 * @route GET /api/posts/comment/:postId
 * @description Get all comments for a post
 * @access Private
 */
export const getAllComments = async (req, res) => {
  const postId = req.params.postId;
  const post = await postModel.findById(postId);
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }
  const comments = await commentModel
    .find({ post: postId, parentComment: null })
    .populate("user", "username email");
  //means we are fetching only top level comments and not replies ,this are parent level comments and not replies ,this are parent level comments
  res
    .status(200)
    .json({ message: "Comments fetched successfully", data: { comments } });
};


/**
 * get all reply comments for a comment
 * @route GET /api/posts/comment/:postId/:commentId
 * @description Get all reply comments for a comment
 * @access Private
 */

  export const getAllReplyComments = async (req, res) => {
    const postId = req.params.postId;
    const parentCommentId = req.params.commentId; 
    const post = await postModel.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    const parentComment = await commentModel.findOne({
      _id: parentCommentId,
      post: postId,
    });
    if (!parentComment) {
      return res.status(404).json({ message: "Parent comment not found" });
    }

    const replies = await commentModel
      .find({ post: postId, parentComment: parentCommentId })
      .populate("user", "username email");

    //means we are fetching only replies to a specific comment
    res
      .status(200)
      .json({ message: "Comments fetched successfully", data: { replies } });
  };

  /**
   * likes
   * @route POST /api/posts/like/:postId
   * @description like a post
   * @access Private
   */

  export const createLike = async (req, res) => {
    const user = req.user;
    const postId = req.params.postId;

    if(!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }



    const findUser = await userModel.findById(user.id);
    if(!findUser) {
      return res.status(404).json({ message: "User not found" });
    }


    if(!postId) {
      return res.status(400).json({ message: "postId is required" });
    }
    const post = await postModel.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }



    const existingLike = await likeModel.findOne({
      user: user.id,
      post: postId,
    });
    if (existingLike) {
      await likeModel.findByIdAndDelete(existingLike._id);
      return res.status(401).json({ message: "You have removed your like from this post", data:{existingLike:false,likeId:existingLike._id}} );
    }

    
    if(!existingLike) {
      const like = await likeModel.create({
        user: user.id,
        post: postId,
      });
      return res.status(201).json({ message: "You have liked this post", data:{like:true,likeId:like._id} });
    }
  };