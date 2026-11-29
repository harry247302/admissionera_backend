const { pool } = require("../config/db");

const fetchCoursesByUniversity = async (req, res) => {
  const { university_id } = req.params;

  try {
    const result = await pool.query(
      `SELECT
          c.degree,
          c.level,
          c.duration,
          c.code,
          c.slug,
          c.study_mode,
    
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'specialization_name', s.name,
              'currency', fs.currency,
              'amount', fs.amount
            )
            ORDER BY fs.id
          ) AS specializations
    
       FROM course_fees fs
    
       JOIN courses c
         ON c.uuid = fs.course_id
        AND c.is_deleted = false
    
       LEFT JOIN specializations s
         ON s.uuid = fs.specialization_id
    
       WHERE fs.university_id = $1
    
       GROUP BY
          c.uuid,
          c.name,
          c.degree,
          c.level,
          c.duration,
          c.code,
          c.slug,
          c.study_mode
    
       ORDER BY c.name`,
      [university_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("fetchCoursesByUniversity error:", err);
    res.status(500).json({ message: "Failed to fetch courses" });
  }
};

module.exports = {
  fetchCoursesByUniversity,
};