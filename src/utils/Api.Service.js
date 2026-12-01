import axios from "axios";
import { Api } from "../config/Config";

export const SignApi = async (detail) => {
    try {
        const res = await axios.post(Api.createAccount, detail);
        return res.data
         // .data function nahi hai, object property hai (brackets nahi aayenge)
        
    } catch (err) {
        console.log(err);
        throw err; // Error ko component tak pohchane ke liye throw karna zaroori hai
    }
}

export const LogApi = async (detail) => {
    try {
        const res = await axios.post(Api.LoginAccount, detail);
        return res.data; 
        
    } catch (err) {
        console.log(err);
        throw err;
    }
}
export const AdminExist = async ()=>{
    try {
        const res = await axios.get(Api.AdminCheck)
        return res.data;
    } catch (err) {
        console.log(err);
         throw err;
    }
}
// 
export const courseList = async()=>{
try {
    const res = await axios.get(Api.CourseList)
    return res.data
} catch (err) {
    console.log(err);
     throw err;
}
}
// 
export const courseInfo = async(id)=>{
    try {
        const res = await axios.get(Api.CourseInfo(id))
        return res.data
    } catch (err) {
    console.log(err);
     throw err;
}
}
// 
export const enrollment = async(detail)=>{
    try {
        const res = await axios.post(Api.Enrolled,detail)
        return res.data
    } catch (err) {
    console.log(err);
     throw err;
}
}
// 
export const EnrolledCourse = async(id)=>{
    try {
        const res = await axios.get(Api.EnrolledList(id))
        return res.data
    } catch (err) {
    console.log(err);
     throw err;
}
}
// 
export const updatepass = async(detail)=>{
    try {
        const res = await axios.put(Api.ChangePassword,detail)
        return res.data
    } catch (err) {
    console.log(err);
     throw err;
}
}
//
export const newCourse = async(detail)=>{
    try {
        const res = await axios.post(Api.AddCourse,detail)
        return res.data
    } catch (err) {
    console.log(err);
     throw err;
}
}
//
export const newStu = async(detail)=>{
    try {
        const res = await axios.post(Api.AddStudent,detail)
        return res.data
    } catch (err) {
    console.log(err);
     throw err;
}
}
// 
export const DeleteCourse = async(id)=>{
    try {
        const res = await axios.delete(Api.DelCourse(id))
        return res.data
    } catch (err) {
    console.log(err);
     throw err;
}
}
// 
export const DeleteStu = async(id)=>{
    try {
        const res = await axios.delete(Api.DelStudent(id))
        return res.data
    } catch (err) {
    console.log(err);
     throw err;
}
}
// 
export const getStudents = async()=>{
try {
    const res = await axios.get(Api.StuList)
    return res.data
} catch (err) {
    console.log(err);
     throw err;
}
}
// 
export const getAdminStats1 = async () => {
    try {
        const res = await axios.get(Api.TotalCourseList)
        const row = res.data.data ? res.data.data[0] : res.data[0] || res.data;
        return typeof row === 'object' ? Object.values(row)[0] : row;
    } catch (err) {
        console.log(err);
        throw err;
    }
};
// 
export const getAdminStats2 = async () => {
    try {
        const res = await axios.get(Api.TotalStuList)
        const row = res.data.data ? res.data.data[0] : res.data[0] || res.data;
        return typeof row === 'object' ? Object.values(row)[0] : row;
    } catch (err) {
        console.log(err);
        throw err;
    }
};
export const getAdminStats3 = async () => {
    try {
        const res = await axios.get(Api.TotalEnrolled)
        const row = res.data.data ? res.data.data[0] : res.data[0] || res.data;
        return typeof row === 'object' ? Object.values(row)[0] : row;
    } catch (err) {
        console.log(err);
        throw err;
    }
};
// 
//
export const Forgot = async (detail) => {
  try {
    const res = await axios.post(Api.ForgetPassword, detail);
    return res.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export const VerifyOtp = async (detail) => {
  try {
    const res = await axios.post(Api.VerifyOtp, detail);
    return res.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export const Reset = async (detail) => {
  try {
    const res = await axios.post(Api.ResetPassword, detail);
    return res.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}