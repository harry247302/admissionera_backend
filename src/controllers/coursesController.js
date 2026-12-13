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

const assignCompaniesToCourse = async (req, res) => {
  try {
    const { course_id, company_ids } = req.body;

    if (!course_id || !Array.isArray(company_ids) || company_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Course ID and Company IDs are required",
      });
    }

    const uniqueCompanyIds = [...new Set(company_ids)];

    const values = [course_id];
    const placeholders = uniqueCompanyIds.map((company_id, index) => {
      values.push(company_id);
      return `($1, $${index + 2})`;
    });

    // ON CONFLICT skips companies already linked to this course
    const query = `
      INSERT INTO course_company_mapping (course_uuid, company_uuid)
      VALUES ${placeholders.join(", ")}
      ON CONFLICT (course_uuid, company_uuid) DO NOTHING
      RETURNING *
    `;

    const result = await pool.query(query, values);

    return res.status(201).json({
      success: true,
      message: "Companies assigned to course successfully",
      total_assigned: result.rowCount,
      already_assigned: uniqueCompanyIds.length - result.rowCount,
      data: result.rows,
    });
  } catch (error) {
    console.error("Assign companies to course error:", error);

    // 23503 = foreign key violation (course or company does not exist)
    if (error.code === "23503") {
      return res.status(404).json({
        success: false,
        message: "Course or one of the companies was not found",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

const fetchCompaniesByCourse = async (req, res) => {
  try {
    const { course_id } = req.params;

    const result = await pool.query(
      `SELECT
          c.uuid,
          c.company_name,
          c.website,
          c.logo,
          m.created_at AS mapped_at
       FROM course_company_mapping m
       INNER JOIN university_reference_companies c
         ON c.uuid = m.company_uuid
       WHERE m.course_uuid = $1
       ORDER BY c.company_name ASC`,
      [course_id]
    );

    return res.status(200).json({
      success: true,
      message: "Companies fetched successfully",
      total: result.rowCount,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get companies by course error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

const removeCompanyFromCourse = async (req, res) => {
  try {
    const { course_id, company_id } = req.params;

    const result = await pool.query(
      `DELETE FROM course_company_mapping
       WHERE course_uuid = $1 AND company_uuid = $2
       RETURNING *`,
      [course_id, company_id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Company is not assigned to this course",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Company removed from course successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Remove company from course error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = {
  fetchCoursesByUniversity,
  assignCompaniesToCourse,
  fetchCompaniesByCourse,
  removeCompanyFromCourse,
};