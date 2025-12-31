import {Router} from 'express'
import { addLectureToCourseById, createCourse, enrolledCourseByUser, getAllCourses, getEnrolledCourseOfUser, getLecturesByCourseId, removeCourse, removeLectureFromCourse, updateCourse } from '../controllers/courseController.js'
import { authorizedRoles, isLoggedIn } from '../middleware/auth.middleware.js'
import upload from '../middleware/multer.middleware.js'
const router = new Router()

router.route('/').get(isLoggedIn,getAllCourses)
.post(
    isLoggedIn,
    authorizedRoles('ADMIN'),
    upload.single('thumbnail'),
    createCourse)
    .delete(isLoggedIn,authorizedRoles('ADMIN'),removeLectureFromCourse)

router.route('/getenrollcourse').get(isLoggedIn,getEnrolledCourseOfUser)
router.route('/:id').get( isLoggedIn,getLecturesByCourseId)
.put(
    
    isLoggedIn
    ,authorizedRoles('ADMIN')
    ,updateCourse)
.delete(
    isLoggedIn,
    authorizedRoles('ADMIN'),
    removeCourse)
.post(
    isLoggedIn,
    authorizedRoles('ADMIN'),
    upload.single('lecture'),
    addLectureToCourseById
)

router.route("/enroll/:courseId").post(isLoggedIn,enrolledCourseByUser)



export default router