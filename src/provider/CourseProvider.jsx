import { createContext, useContext, useEffect, useState } from "react";
import { courseList } from "../utils/Api.Service";
import { Alert } from "react-native";

const CourseContext = createContext();
 export const CourseProvider=({children})=>{

 // 1. State banayein jahan backend ka data save hoga
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // 2. useEffect component ke ANDAR likhein
  const getData = async () => {
      try {
        const result = await courseList();
        // Backend { message: '...', data: [...] } bhej raha hai, is liye result.data save karein
        setCourses(result.data || []); 
      } catch (err) {
        console.log('Error fetching courses:', err);
        Alert.alert('Error', 'Courses are not loading...');
      } finally {
        setLoading(false);
      }
    };
  useEffect(() => {
    getData();
  }, []);
      
 return(
 <CourseContext.Provider value={{courses,setCourses,loading,setLoading,getData}}>
    {children}
 </CourseContext.Provider>
 )}
 export const useCourses = ()=> useContext(CourseContext)