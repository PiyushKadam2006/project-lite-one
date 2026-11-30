import { Router } from "express"
import { authenticate } from "../middleware/auth.middleware.js"
import multer from "multer"
import { createPost ,getPosts,getUserPosts,addComment,addCommentReply,getAllComments,getAllReplyComments,createLike} from "../controllers/post.controller.js"
const router = Router();


const storage = multer.diskStorage({
    destination : function (req,file,cb){
        cb(null,"src/public/uploads/")},
    filename : function (req,file,cb){

        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random()*1E9)}`;
        cb(null,uniqueSuffix+ " - " + file.originalname)
    }
})


const upload = multer({storage : storage })
/**
 * @route POST /api/posts
 * @description Create a new post
 * @access Private
 */



router.post("/",authenticate,upload.array('files',10),createPost)

router.get("/",authenticate,getPosts)


/**
 * @route GET /api/posts/:userId    
 * @description particular posts 
 * @access public
 */
router.get("/:userId",authenticate,getUserPosts);


/**
 * @route POST /api/posts/comment/:postId
 * @description Add a comment to a post
 * @access Private
 */
router.post("/comment/:postId",authenticate,addComment)
//content
/**
 * @route POST /api/posts/comment/:postId/reply/:commentId
 * @description Add a reply to a comment
 * @access Private
 */
router.post("/comment/:postId/:commentId",authenticate,addCommentReply)
//content

/**
 * 
 * @route GET /api/posts/comment/:postId
 * @description Get all comments for a post
 * @access Private
 */

router.get("/comment/:postId",authenticate,getAllComments)
//toplevel comments and not replies ,this are parent level comments and not replies ,this are parent level comments

/**
 * @route GET /api/posts/comment/:postId/:commentId
 * @description Get all reply comments for a comment
 * @access Private
 */
router.get("/comment/:postId/:commentId",authenticate,getAllReplyComments)

/**
 * @route POST /api/posts/like/:postId
 * @description like a post
 * @access Private
 */
router.post("/like/:postId",authenticate,createLike);

export default router ;