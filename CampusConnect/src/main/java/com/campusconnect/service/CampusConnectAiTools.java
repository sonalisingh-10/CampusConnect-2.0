package com.campusconnect.service;

import com.campusconnect.entity.AdmissionApplication;
import com.campusconnect.entity.Course;
import com.campusconnect.entity.Job;
import com.campusconnect.entity.JobApplication;
import com.campusconnect.entity.JobStatus;
import com.campusconnect.entity.RecruiterProfile;
import com.campusconnect.entity.StudentProfile;
import com.campusconnect.repository.AdmissionApplicationRepository;
import com.campusconnect.repository.CourseRepository;
import com.campusconnect.repository.JobApplicationRepository;
import com.campusconnect.repository.JobRepository;
import com.campusconnect.repository.RecruiterProfileRepository;
import com.campusconnect.repository.StudentProfileRepository;
import org.springframework.ai.chat.model.ToolContext;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class CampusConnectAiTools {

    private final StudentProfileRepository studentProfileRepository;
    private final CourseRepository courseRepository;
    private final JobRepository jobRepository;
    private final AdmissionApplicationRepository admissionApplicationRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;

    public CampusConnectAiTools(
            StudentProfileRepository studentProfileRepository,
            CourseRepository courseRepository,
            JobRepository jobRepository,
            AdmissionApplicationRepository admissionApplicationRepository,
            JobApplicationRepository jobApplicationRepository,
            RecruiterProfileRepository recruiterProfileRepository) {

        this.studentProfileRepository =
                studentProfileRepository;

        this.courseRepository =
                courseRepository;

        this.jobRepository =
                jobRepository;

        this.admissionApplicationRepository =
                admissionApplicationRepository;

        this.jobApplicationRepository =
                jobApplicationRepository;

        this.recruiterProfileRepository =
                recruiterProfileRepository;
    }

    // =========================================================
    // STUDENT TOOLS
    // =========================================================

    @Tool(
            name = "getMyStudentProfile",
            description = """
                    Retrieve the currently authenticated student's
                    academic profile, including department, semester,
                    education, interests and bio.

                    Use this when a student asks about their own
                    profile or when personalized course/job
                    recommendations require their profile.
                    """
    )
    public String getMyStudentProfile(
            ToolContext toolContext) {

        String email =
                getRequiredEmail(toolContext);

        StudentProfile studentProfile =
                studentProfileRepository
                        .findByUser_Email(email)
                        .orElse(null);

        if (studentProfile == null) {
            return "No student profile was found for the authenticated user.";
        }

        return """
                Student Profile:
                Name: %s
                Email: %s
                Department: %s
                Semester: %s
                Education: %s
                Interests: %s
                Bio: %s
                """.formatted(
                safe(studentProfile.getUser().getName()),
                safe(studentProfile.getUser().getEmail()),
                safe(studentProfile.getDepartment()),
                studentProfile.getSemester() == null
                        ? "Not available"
                        : studentProfile.getSemester(),
                safe(studentProfile.getEducation()),
                safe(studentProfile.getInterests()),
                safe(studentProfile.getBio())
        );
    }

    @Tool(
            name = "getMyAdmissionApplications",
            description = """
                    Retrieve all admission applications belonging
                    to the currently authenticated student.

                    Use this for questions about admission application
                    status, applied colleges, courses, application
                    dates and acceptance.
                    """
    )
    public String getMyAdmissionApplications(
            ToolContext toolContext) {

        String email =
                getRequiredEmail(toolContext);

        List<AdmissionApplication> applications =
                admissionApplicationRepository
                        .findByStudent_User_EmailOrderByAppliedAtDesc(
                                email
                        );

        if (applications.isEmpty()) {
            return "The student has no admission applications.";
        }

        StringBuilder result =
                new StringBuilder(
                        "Student Admission Applications:\n"
                );

        for (AdmissionApplication application :
                applications) {

            result.append(
                    """
                    - Application ID: %s
                      College: %s
                      Course: %s
                      Status: %s
                      Applied At: %s
                      Accepted At: %s
                    """.formatted(
                            application.getId(),
                            safe(
                                    application
                                            .getCollege()
                                            .getCollegeName()
                            ),
                            safe(
                                    application
                                            .getCourse()
                                            .getCourseName()
                            ),
                            safeEnum(application.getStatus()),
                            application.getAppliedAt(),
                            application.getAcceptedAt() == null
                                    ? "Not accepted yet"
                                    : application.getAcceptedAt()
                    )
            );
        }

        return result.toString();
    }

    @Tool(
            name = "getMyJobApplications",
            description = """
                    Retrieve all job applications belonging to the
                    currently authenticated student.

                    Use this when the student asks about jobs they
                    applied to, application status, match score,
                    job title, location or application date.
                    """
    )
    public String getMyJobApplications(
            ToolContext toolContext) {

        String email =
                getRequiredEmail(toolContext);

        List<JobApplication> applications =
                jobApplicationRepository
                        .findByStudent_User_EmailOrderByAppliedAtDesc(
                                email
                        );

        if (applications.isEmpty()) {
            return "The student has no job applications.";
        }

        StringBuilder result =
                new StringBuilder(
                        "Student Job Applications:\n"
                );

        for (JobApplication application :
                applications) {

            Job job =
                    application.getJob();

            result.append(
                    """
                    - Application ID: %s
                      Job Title: %s
                      Location: %s
                      Job Type: %s
                      Status: %s
                      Match Score: %s
                      Applied At: %s
                    """.formatted(
                            application.getId(),
                            safe(job.getTitle()),
                            safe(job.getLocation()),
                            safe(job.getJobType()),
                            safeEnum(application.getStatus()),
                            application.getMatchScore() == null
                                    ? "Not available"
                                    : application.getMatchScore(),
                            application.getAppliedAt()
                    )
            );
        }

        return result.toString();
    }

    // =========================================================
    // GENERAL COURSE TOOL
    // =========================================================

    @Tool(
            name = "searchCourses",
            description = """
                    Search CampusConnect courses from the database.

                    Use this when the user asks about courses,
                    B.Tech programs, departments, eligibility,
                    duration or fees.

                    Search using a course name, department,
                    or eligibility-related keyword.
                    """
    )
    public String searchCourses(
            @ToolParam(
                    description =
                            "Course, department or eligibility keyword"
            )
            String keyword) {

        if (keyword == null ||
                keyword.isBlank()) {

            return "Please provide a course search keyword.";
        }

        List<Course> courses =
                courseRepository.searchCourses(
                        keyword.trim()
                );

        if (courses.isEmpty()) {
            return "No matching courses were found.";
        }

        StringBuilder result =
                new StringBuilder(
                        "Matching CampusConnect Courses:\n"
                );

        for (Course course : courses) {

            result.append(
                    """
                    - Course: %s
                      Department: %s
                      College: %s
                      Duration: %s
                      Fees: %s
                      Eligibility: %s
                    """.formatted(
                            safe(course.getCourseName()),
                            safe(course.getDepartment()),
                            safe(
                                    course.getCollege()
                                            .getCollegeName()
                            ),
                            safe(course.getDuration()),
                            course.getFees() == null
                                    ? "Not available"
                                    : course.getFees(),
                            safe(course.getEligibility())
                    )
            );
        }

        return result.toString();
    }

    // =========================================================
    // GENERAL JOB SEARCH TOOL
    // =========================================================

    @Tool(
            name = "searchOpenJobs",
            description = """
                    Search currently open jobs in CampusConnect.

                    Use this when the user asks about jobs,
                    internships or open opportunities matching
                    a skill, title, technology, eligibility,
                    location or description.
                    """
    )
    public String searchOpenJobs(
            @ToolParam(
                    description =
                            "Job title, skill, technology, eligibility or keyword"
            )
            String keyword) {

        if (keyword == null ||
                keyword.isBlank()) {

            return "Please provide a job search keyword.";
        }

        List<Job> jobs =
                jobRepository.searchOpenJobs(
                        keyword.trim(),
                        JobStatus.OPEN
                );

        if (jobs.isEmpty()) {
            return "No matching open jobs were found.";
        }

        StringBuilder result =
                new StringBuilder(
                        "Matching Open CampusConnect Jobs:\n"
                );

        for (Job job : jobs) {

            result.append(
                    """
                    - Job Title: %s
                      Location: %s
                      Job Type: %s
                      Salary: %s
                      Required Skills: %s
                      Eligibility: %s
                      Experience: %s
                      Description: %s
                      Created At: %s
                    """.formatted(
                            safe(job.getTitle()),
                            safe(job.getLocation()),
                            safe(job.getJobType()),
                            job.getSalary() == null
                                    ? "Not available"
                                    : job.getSalary(),
                            safe(job.getRequiredSkills()),
                            safe(job.getEligibility()),
                            safe(job.getExperience()),
                            safe(job.getDescription()),
                            job.getCreatedAt()
                    )
            );
        }

        return result.toString();
    }

    // =========================================================
    // RECRUITER TOOLS
    // =========================================================

    @Tool(
            name = "getMyRecruiterProfile",
            description = """
                    Retrieve the currently authenticated recruiter's
                    company profile.

                    Use this when the recruiter asks about their own
                    company profile, company name, industry, location,
                    website or description.
                    """
    )
    public String getMyRecruiterProfile(
            ToolContext toolContext) {

        String email =
                getRequiredEmail(toolContext);

        RecruiterProfile recruiterProfile =
                recruiterProfileRepository
                        .findByUser_Email(email)
                        .orElse(null);

        if (recruiterProfile == null) {
            return "No recruiter profile was found for the authenticated user.";
        }

        return """
                Recruiter Profile:
                Company: %s
                Industry: %s
                Location: %s
                Website: %s
                Description: %s
                """.formatted(
                safe(recruiterProfile.getCompanyName()),
                safe(recruiterProfile.getIndustry()),
                safe(recruiterProfile.getLocation()),
                safe(recruiterProfile.getWebsite()),
                safe(recruiterProfile.getDescription())
        );
    }

    @Tool(
            name = "getMyJobs",
            description = """
                    Retrieve all jobs created by the currently
                    authenticated recruiter.

                    Use this when a recruiter asks about their own
                    jobs, open jobs, job status, salary, required
                    skills, eligibility or job details.
                    """
    )
    public String getMyJobs(
            ToolContext toolContext) {

        String email =
                getRequiredEmail(toolContext);

        List<Job> jobs =
                jobRepository
                        .findByRecruiter_User_EmailOrderByCreatedAtDesc(
                                email
                        );

        if (jobs.isEmpty()) {
            return "The recruiter has not created any jobs.";
        }

        StringBuilder result =
                new StringBuilder(
                        "Recruiter's Jobs:\n"
                );

        for (Job job : jobs) {

            result.append(
                    """
                    - Job ID: %s
                      Title: %s
                      Status: %s
                      Location: %s
                      Job Type: %s
                      Salary: %s
                      Required Skills: %s
                      Eligibility: %s
                      Experience: %s
                      Description: %s
                      Created At: %s
                    """.formatted(
                            job.getId(),
                            safe(job.getTitle()),
                            safeEnum(job.getStatus()),
                            safe(job.getLocation()),
                            safe(job.getJobType()),
                            job.getSalary() == null
                                    ? "Not available"
                                    : job.getSalary(),
                            safe(job.getRequiredSkills()),
                            safe(job.getEligibility()),
                            safe(job.getExperience()),
                            safe(job.getDescription()),
                            job.getCreatedAt()
                    )
            );
        }

        return result.toString();
    }

    @Tool(
            name = "getMyJobApplicants",
            description = """
                    Retrieve applicants for jobs belonging to the
                    currently authenticated recruiter.

                    Use this when a recruiter asks about applicants,
                    candidates, application status, match scores,
                    applied jobs, candidate names or candidate
                    academic information.

                    Never use this tool to retrieve applicants for
                    another recruiter.
                    """
    )
    public String getMyJobApplicants(
            ToolContext toolContext) {

        String email =
                getRequiredEmail(toolContext);

        List<JobApplication> applications =
                jobApplicationRepository
                        .findByJob_Recruiter_User_EmailOrderByAppliedAtDesc(
                                email
                        );

        if (applications.isEmpty()) {
            return "No applicants were found for the recruiter's jobs.";
        }

        StringBuilder result =
                new StringBuilder(
                        "Applicants for Recruiter's Jobs:\n"
                );

        for (JobApplication application :
                applications) {

            StudentProfile student =
                    application.getStudent();

            Job job =
                    application.getJob();

            result.append(
                    """
                    - Application ID: %s
                      Job: %s
                      Candidate Name: %s
                      Candidate Email: %s
                      Department: %s
                      Semester: %s
                      Education: %s
                      Interests: %s
                      Application Status: %s
                      Match Score: %s
                      Applied At: %s
                    """.formatted(
                            application.getId(),
                            safe(job.getTitle()),
                            safe(student.getUser().getName()),
                            safe(student.getUser().getEmail()),
                            safe(student.getDepartment()),
                            student.getSemester() == null
                                    ? "Not available"
                                    : student.getSemester(),
                            safe(student.getEducation()),
                            safe(student.getInterests()),
                            safeEnum(application.getStatus()),
                            application.getMatchScore() == null
                                    ? "Not available"
                                    : application.getMatchScore(),
                            application.getAppliedAt()
                    )
            );
        }

        return result.toString();
    }

    // =========================================================
    // INTERNAL HELPERS
    // =========================================================

    private String getRequiredEmail(
            ToolContext toolContext) {

        if (toolContext == null ||
                toolContext.getContext() == null) {

            throw new IllegalArgumentException(
                    "Authenticated user context is required."
            );
        }

        Object email =
                toolContext
                        .getContext()
                        .get("userEmail");

        if (email == null ||
                email.toString().isBlank()) {

            throw new IllegalArgumentException(
                    "Authenticated user email is required."
            );
        }

        return email.toString();
    }

    private String safe(String value) {

        return value == null ||
                value.isBlank()
                ? "Not available"
                : value;
    }

    private String safeEnum(Enum<?> value) {

        return value == null
                ? "Not available"
                : value.name();
    }
}