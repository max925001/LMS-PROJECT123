
import mongoose from "mongoose"
import Course from "../models/course.model.js"
import User from "../models/userModels.js"
import AppError from "../utilis/error.util.js"
//import { isLoggedIn } from "../middleware/auth.middleware.js"
import cloudinary from 'cloudinary'
import fs from 'fs/promises'

const getAllCourses = async (req, res, next) => {
  try {
    
    const userId = req.user?.id; // from your auth middleware

    let query = {};

    // If user is logged in → exclude their enrolled courses
    if (userId) {
      const user = await User.findById(userId).select('enrolledCourses.course');

      if (user && user.enrolledCourses?.length > 0) {
        // Extract just the course IDs
        const enrolledIds = user.enrolledCourses.map(enroll => enroll.course);
        

        query._id = { $nin: enrolledIds }; // "not in" operator
      }
    }

    // Fetch courses (exclude lectures for performance)
    const courses = await Course.find(query)
      .select('-lectures') // exclude heavy lectures array
      .sort({ createdAt: -1 }) // optional: newest first
      .lean(); // faster response (plain JS objects)

      

    return res.status(200).json({
      success: true,
      message: 'All available courses',
      count: courses.length,
      courses,
    });
  } catch (error) {
    return next(new AppError(error.message, 500));
  }
};

const getLecturesByCourseId =async(req,res,next) =>{

try{

const {id} = req.params
console.log(id)
const course = await Course.findById(id)

if(!course){
    return next(
        new AppError('Invalid course id',400))
}

res.json({
   success: true,
   message:'course lectures fetched successfully',
   lectures: course.lectures
})

}catch(e){
return next(
    new AppError(e.message,500)
)
}


}





const createCourse = async(req,res,next) =>{

const {title ,description ,category ,createdBy} = req.body

if(!title || !description || !category || !createdBy){


    return next(
        new AppError('All fields are required' ,400)
    )
}


const course = await Course.create({
    title,
    description,
    category,
    createdBy
,thumbnail:{
    public_id:'Dummy',
    secure_url:"Dummy"
    
        
    
    
    
       
    
    }

})
if(!course){
    return next(
        new AppError('Course could not created please try again',400)
    )
}

if(req.file){

const result = await cloudinary.v2.uploader.upload(req.file.path ,{

    folder: 'lms'
})

if(result){
course.thumbnail.public_id = result.public_id
course.thumbnail.secure_url = result.secure_url

}

fs.rm(`uploads/${req.file.filename}`)

}



 await course.save()

 res.status(200).json({
    success: true,
    message:'Course created successful',
    course
 })

}


const updateCourse = async(req,res,next) =>{



    try{

        const { id} = req.params
        
        const course = await Course.findByIdAndUpdate(
           id,
           {
            $set: req.body // use for overwrite
           } ,
           {
            runValidators: true // use for data validation 
           }
        )
        
        
        if(!course){
        
        
            return next(
                new AppError('Course with given id does not exist', 500))
        
        }
        
        res.status(200).json({
        success: true,
        message: 'Course update successfully',
        course
        
        })
        
        
        }catch(e){
        
        return next(
            new AppError(e.message, 500)
        )
        }
        





}
const removeCourse = async(req,res,next) =>{

try{

const { id} = req.params

const course = await Course.findById(
  id
)

if(!course){
    return next(
        new AppError('course with given id does not exist' ,500)
    )
}


await Course.findByIdAndDelete(id)

res.status(200).json({
    success: true,
    message:'Course deleted successfully'
})



}catch(e){

return next(
    new AppError(e.message, 500)
)
}


}





const addLectureToCourseById = async(req,res,next) =>{
try{

    const {title, description} =req.body
    const {id} = req.params
    if(!title || !description){
        return next(
            new AppError('All fields are required' ,400)
        )
    }
    const course = await Course.findById(id)

if(!course){
    return next(
        new AppError('Course with given id does not exist' ,500)
    )
}

const lectureData = {
    title,
    description,
    lecture:{}
}
if(req.file){


    try{
        const result = await cloudinary.v2.uploader.upload(req.file.path ,{

            folder: 'lms',
            chunk_size: 60000000, // 60 mb size
            resource_type: 'video',
        })
        
        if(result){
        lectureData.lecture.public_id = result.public_id
        lectureData.lecture.secure_url = result.secure_url
        
        }
        
        fs.rm(`uploads/${req.file.filename}`)
        
        
    }catch(e){

return next(
    new AppError(e.message ,500)
)

    }

}


course.lectures.push(lectureData)

course.numberOfLectures = course.lectures.length

await course.save()

res.status(200).json({
    success: true,
    message:"Lecture successfully added to the course",
    course
})



}

catch(e){


    
return next(
    new AppError(e.message ,500))
}





}



const removeLectureFromCourse = async(req,res,next) =>{
    

const {courseId,lectureId} = req.query 
// console.log("remove",courseId,lectureId)


if(!courseId){
return next (new AppError('course id is required',400))

}
if(!lectureId){
    return next (new AppError('lecture id is required',400))
}

const course  = await Course.findById(courseId)
if(!course){
return next(new AppError('course with given id does not exist',400))
}


const lectureIndex = course.lectures.findIndex((lecture) =>lecture._id.toString() === lectureId.toString())


if(lectureIndex === -1){
    return next(new AppError('lecture with given id does not exist',400))

}

await cloudinary.v2.uploader.destroy(
    course.lectures[lectureIndex].lecture.public_id,
    {
      resource_type: 'video',
    }
  );


  // Remove the lecture from the array
  course.lectures.splice(lectureIndex, 1);

  // update the number of lectures based on lectres array length
  course.numberOfLectures = course.lectures.length;

  // Save the course object
  await course.save();

  // Return response
  res.status(200).json({
    success: true,
    message: 'Course lecture removed successfully',
  });





}


const enrolledCourseByUser = async (req, res, next) => {
  try {
   
    const { courseId } = req.params;
    const userId = req.user.id;

    // 1. Validate IDs
    if (!mongoose.Types.ObjectId.isValid(courseId) || !mongoose.Types.ObjectId.isValid(userId)) {
      return next(new AppError('Invalid course ID or user ID', 400));
    }

    // 2. Find user and explicitly include enrolledCourses
    const user = await User.findById(userId).select('+enrolledCourses');

    if (!user) {
      return next(new AppError('User does not exist. Please login first', 401));
    }

    // 3. Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    // 4. Check if user is already enrolled in this course
    // Correct way: check inside sub-document array
    const isAlreadyEnrolled = user.enrolledCourses.some(
      (enrollment) => enrollment.course.toString() === courseId
    );

    if (isAlreadyEnrolled) {
      return next(new AppError('You are already enrolled in this course', 400));
    }

    // 5. Enroll - push new sub-document (matches your schema)
    user.enrolledCourses.push({
      course: courseId,
      enrolledAt: new Date(),
      progress: 0,
      // lastWatchedLecture: null, // optional, can leave undefined
    });

    // 6. Save and handle errors
    await user.save();

    // 7. Success response
    return res.status(200).json({
      success: true,
      message: 'Successfully enrolled in the course',
    });
  } catch (error) {
    console.error('Enrollment error:', error);
    return next(new AppError(error.message || 'Server error during enrollment', 500));
  }
};


const getEnrolledCourseOfUser = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // 1️⃣ Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return next(new AppError('Invalid user ID', 400));
    }

    // 2️⃣ Find user + explicitly include enrolledCourses + populate course
    const user = await User.findById(userId)
      .select('+enrolledCourses')
      .populate({
        path: 'enrolledCourses.course',
        select: 'title description category thumbnail createdBy numberOfLectures'
      });

    // 3️⃣ User existence check
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // 4️⃣ Return enrolled courses
    return res.status(200).json({
      success: true,
      count: user.enrolledCourses.length,
      enrolledCourses: user.enrolledCourses
    });

  } catch (error) {
    return next(new AppError(error.message, 500));
  }
};

export{getAllCourses,
    getLecturesByCourseId

,createCourse
,updateCourse
,removeCourse,
addLectureToCourseById
,removeLectureFromCourse,
enrolledCourseByUser,
getEnrolledCourseOfUser

}