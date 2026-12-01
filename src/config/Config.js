import Config from "react-native-config";

const ApiUrl = 'http://192.168.1.2:2600'

export const Api = {
    createAccount: `${ApiUrl}/SignUp`,
    LoginAccount:  `${ApiUrl}/Login`,
    AdminCheck:  `${ApiUrl}/check-admin`,
    CourseList:  `${ApiUrl}/courselist`,
    StuList:  `${ApiUrl}/stulist`,
    CourseInfo: (id)=> `${ApiUrl}/coursedetail/${id}`,
    Enrolled: `${ApiUrl}/enrolled`,
    EnrolledList: (id)=> `${ApiUrl}/enrolledlist/${id}`,
    ChangePassword: `${ApiUrl}/changePassword`,
    AddStudent: `${ApiUrl}/AddStudent`,
    AddCourse: `${ApiUrl}/AddCourse`,
    DelCourse: (id)=> `${ApiUrl}/DelCourse/${id}`,
    DelStudent: (id)=> `${ApiUrl}/DelStudent/${id}`,
    TotalCourseList:  `${ApiUrl}/totalcourselist`,
     TotalStuList:  `${ApiUrl}/totalstulist`,
    TotalEnrolled:  `${ApiUrl}/totalenrolled`,
    ForgetPassword: `${ApiUrl}/forgotpassword`,
    ResetPassword: `${ApiUrl}/resetpassword`,
    VerifyOtp: `${ApiUrl}/verifyotp`,
}