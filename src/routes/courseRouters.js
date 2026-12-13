const express = require("express");
const {
  fetchCoursesByUniversity,
  assignCompaniesToCourse,
  fetchCompaniesByCourse,
  removeCompanyFromCourse,
} = require("../controllers/coursesController");
const courseRouters = express.Router();

// courseRouters.get('/courses', getCourses);
// courseRouters.get('/courses/:id', getCourseById);
// courseRouters.post('/courses', createCourse);
// courseRouters.put('/courses/:id', updateCourse);
courseRouters.get('/courses/:university_id', fetchCoursesByUniversity);

// Course <-> company mapping
courseRouters.post('/assign-companies', assignCompaniesToCourse);
courseRouters.get('/companies/:course_id', fetchCompaniesByCourse);
courseRouters.delete('/companies/:course_id/:company_id', removeCompanyFromCourse);

module.exports = courseRouters;