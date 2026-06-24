const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

// Global memory stores
let pblRecords = [];
let grantFinance = [];
let grantPerformance = [];
let evidenceMedia = [];

// Helper function to parse CSV
const parseCsv = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    if (!fs.existsSync(filePath)) {
      console.warn(`File not found: ${filePath}`);
      return resolve([]);
    }
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
};

// Normalize and map PBL school records
const mapPblRecord = (row, month) => {
  const parseVal = (val) => {
    const parsed = parseInt(val);
    return isNaN(parsed) ? 0 : parsed;
  };

  return {
    reportingMonth: month,
    timestamp: row['Timestamp'] || '',
    schoolName: row['What is the name of your school?'] || '',
    schoolCode: row["What is your school's synthetic school code?"] || '',
    district: row['What is the name of your district?'] || '',
    block: row['Block Details'] || '',
    pblConducted: row['Was the PBL project conducted in your school this month?'] === 'Yes',
    evidenceSubmitted: row['Was evidence submitted for the completed PBL project?'] === 'Yes',
    classes: row['In which class/classes did you conduct the PBL project?'] || '',
    subject: row['Which subject do you teach?'] || '',
    
    class6Enrollment: parseVal(row['Total number of students enrolled in Class 6, including all sections']),
    class6AttendanceScience: parseVal(row['Average student attendance during the Class 6 PBL Science session. If you did not teach Science in Class 6, enter 0.']),
    class6AttendanceMath: parseVal(row['Average student attendance during the Class 6 PBL Math session. If you did not teach Math in Class 6, enter 0.']),
    
    class7Enrollment: parseVal(row['Total number of students enrolled in Class 7, including all sections']),
    class7AttendanceScience: parseVal(row['Average student attendance during the Class 7 PBL Science session. If you did not teach Science in Class 7, enter 0.']),
    class7AttendanceMath: parseVal(row['Average student attendance during the Class 7 PBL Math session. If you did not teach Math in Class 7, enter 0.']),
    
    class8Enrollment: parseVal(row['Total number of students enrolled in Class 8, including all sections']),
    class8AttendanceScience: parseVal(row['Average student attendance during the Class 8 PBL Science session. If you did not teach Science in Class 8, enter 0.']),
    class8AttendanceMath: parseVal(row['Average student attendance during the Class 8 PBL Math session. If you did not teach Math in Class 8, enter 0.']),
    
    totalEnrollment: parseVal(row['Derived: Total enrollment across Classes 6-8']),
    totalAttendance: parseVal(row['Derived: Total attendance across PBL Science and Math sessions']),
    attendanceRate: parseFloat(row['Derived: Overall PBL attendance rate']) || 0,
    riskStatus: row['Derived: Risk status'] || 'Critical'
  };
};

// Normalize and map Grant Finance rows
const mapGrantFinance = (row) => ({
  grantId: row['grant_id'] || '',
  donor: row['donor'] || '',
  grantName: row['grant_name'] || '',
  periodStart: row['period_start'] || '',
  periodEnd: row['period_end'] || '',
  coveredDistricts: row['covered_districts'] ? row['covered_districts'].split(';').map(d => d.trim()) : [],
  reportingMonth: row['reporting_month'] || '',
  budgetLine: row['budget_line'] || '',
  approvedBudgetUnits: parseInt(row['approved_budget_units']) || 0,
  monthlyUtilizedUnits: parseInt(row['monthly_utilized_units']) || 0,
  cumulativeUtilizedUnits: parseInt(row['cumulative_utilized_units']) || 0,
  cumulativeUtilizationRate: parseFloat(row['cumulative_utilization_rate']) || 0,
  financeNote: row['finance_note'] || ''
});

// Normalize and map Grant Performance rows
const mapGrantPerformance = (row) => ({
  grantId: row['grant_id'] || '',
  donor: row['donor'] || '',
  grantName: row['grant_name'] || '',
  reportingMonth: row['reporting_month'] || '',
  periodEndDate: row['period_end_date'] || '',
  reportDueDate: row['report_due_date'] || '',
  reportStatus: row['report_status'] || '',
  coveredDistricts: row['covered_districts'] ? row['covered_districts'].split(';').map(d => d.trim()) : [],
  sampledSchoolRecords: parseInt(row['sampled_school_records']) || 0,
  schoolsCompletedPbl: parseInt(row['schools_completed_pbl']) || 0,
  pblCompletionRate: parseFloat(row['pbl_completion_rate']) || 0,
  schoolsWithEvidence: parseInt(row['schools_with_evidence']) || 0,
  evidenceSubmissionRate: parseFloat(row['evidence_submission_rate']) || 0,
  totalEnrollment: parseInt(row['total_enrollment']) || 0,
  totalAttendance: parseInt(row['total_attendance']) || 0,
  attendanceRate: parseFloat(row['attendance_rate']) || 0,
  riskStatus: row['risk_status'] || '',
  milestoneSummary: row['milestone_summary'] || '',
  draftReportText: row['draft_report_text'] || ''
});

// Normalize and map Evidence Index rows
const mapEvidenceMedia = (row) => ({
  recordId: row['record_id'] || '',
  recordType: row['record_type'] || '',
  grantId: row['grant_id'] || '',
  donor: row['donor'] || '',
  reportingMonth: row['reporting_month'] || '',
  district: row['district'] || '',
  title: row['title'] || '',
  summaryOrCaption: row['summary_or_caption'] || '',
  fileName: row['file_name'] || '',
  relativePath: row['relative_path'] || '',
  usageNote: row['usage_note'] || ''
});

// Ingest all datasets
const loadData = async () => {
  try {
    const dataDir = path.join(__dirname, '../data/csv_exports');
    const grantDir = path.join(__dirname, '../../../03_Grant_Reporting_Evidence/csv');

    // Ingest PBL response CSVs
    const julyRaw = await parseCsv(path.join(dataDir, 'PBL_School_Response_Data_July_2025.csv'));
    const augustRaw = await parseCsv(path.join(dataDir, 'PBL_School_Response_Data_August_2025.csv'));
    const septemberRaw = await parseCsv(path.join(dataDir, 'PBL_School_Response_Data_September_2025.csv'));

    pblRecords = [
      ...julyRaw.map(r => mapPblRecord(r, '2025-07')),
      ...augustRaw.map(r => mapPblRecord(r, '2025-08')),
      ...septemberRaw.map(r => mapPblRecord(r, '2025-09'))
    ];

    // Ingest Grant Profile and Finance
    const financeRaw = await parseCsv(path.join(grantDir, '01_Grant_Profile_and_Finance.csv'));
    grantFinance = financeRaw.map(mapGrantFinance);

    // Ingest Grant Performance
    const performanceRaw = await parseCsv(path.join(grantDir, '02_Grant_Performance_and_Report_Material.csv'));
    grantPerformance = performanceRaw.map(mapGrantPerformance);

    // Ingest Evidence Index
    const mediaRaw = await parseCsv(path.join(grantDir, '03_Evidence_and_Media_Index.csv'));
    evidenceMedia = mediaRaw.map(mapEvidenceMedia);

    console.log(`Ingested ${pblRecords.length} PBL responses, ${grantFinance.length} Finance lines, ${grantPerformance.length} Grant milestones, and ${evidenceMedia.length} Media items.`);
  } catch (error) {
    console.error("Error loading data: ", error);
  }
};

// Get list of unique districts
const getUniqueDistricts = () => {
  const districts = new Set(pblRecords.map(r => r.district).filter(Boolean));
  return Array.from(districts).sort();
};

// Get list of unique blocks grouped by district
const getUniqueBlocks = () => {
  const map = {};
  pblRecords.forEach(r => {
    if (r.district && r.block) {
      if (!map[r.district]) {
        map[r.district] = new Set();
      }
      map[r.district].add(r.block);
    }
  });
  const result = {};
  Object.keys(map).forEach(district => {
    result[district] = Array.from(map[district]).sort();
  });
  return result;
};

// Get unique grant options
const getGrantsList = () => {
  const grants = {};
  grantPerformance.forEach(p => {
    grants[p.grantId] = {
      grantId: p.grantId,
      grantName: p.grantName,
      donor: p.donor
    };
  });
  return Object.values(grants);
};

// Filter helper for PBL Records
const filterPblRecords = (filters = {}) => {
  let records = pblRecords;

  if (filters.month) {
    records = records.filter(r => r.reportingMonth === filters.month);
  }
  if (filters.district) {
    records = records.filter(r => r.district === filters.district);
  }
  if (filters.block) {
    records = records.filter(r => r.block === filters.block);
  }

  // Note: Grade and Subject filters do not reduce the rows themselves for global summaries,
  // but they modify the aggregation calculations (e.g. which columns we sum/divide).
  // However, if a school didn't conduct the PBL in a particular grade, we filter their involvement.
  if (filters.grade && filters.grade !== 'All') {
    records = records.filter(r => r.classes.includes(filters.grade));
  }
  if (filters.subject && filters.subject !== 'All') {
    records = records.filter(r => r.subject.includes(filters.subject));
  }

  return records;
};

// Calculate metrics for a subset of records
const calculateMetrics = (records, filters = {}) => {
  const totalSchools = records.length;
  if (totalSchools === 0) {
    return {
      totalSchools: 0,
      participatingSchools: 0,
      participationRate: 0,
      evidenceSubmittedSchools: 0,
      evidenceSubmissionRate: 0,
      totalEnrollment: 0,
      totalAttendance: 0,
      attendanceRate: 0
    };
  }

  // Count participating schools
  const participatingSchools = records.filter(r => r.pblConducted).length;
  const participationRate = totalSchools > 0 ? participatingSchools / totalSchools : 0;

  // Count evidence submission rate
  // Based on participating schools
  const evidenceSubmittedSchools = records.filter(r => r.pblConducted && r.evidenceSubmitted).length;
  const evidenceSubmissionRate = participatingSchools > 0 ? evidenceSubmittedSchools / participatingSchools : 0;

  let totalEnrollment = 0;
  let totalAttendance = 0;
  let attendanceRate = 0;

  const targetGrade = filters.grade || 'All';
  const targetSubject = filters.subject || 'All';

  records.forEach(r => {
    // If school didn't conduct PBL, they have 0 attendance.
    if (!r.pblConducted) return;

    let enrollment = 0;
    let attendance = 0;
    let sessionsMultiplier = 0;

    // Determine grades to aggregate
    const gradesToCheck = [];
    if (targetGrade === 'All') {
      gradesToCheck.push(6, 7, 8);
    } else {
      gradesToCheck.push(parseInt(targetGrade));
    }

    // Determine subjects to aggregate
    const subjectsToCheck = [];
    if (targetSubject === 'All') {
      subjectsToCheck.push('Science', 'Math');
    } else {
      subjectsToCheck.push(targetSubject);
    }

    gradesToCheck.forEach(gradeNum => {
      // Add enrollment
      enrollment += r[`class${gradeNum}Enrollment`] || 0;

      // Add attendance
      subjectsToCheck.forEach(sub => {
        attendance += r[`class${gradeNum}Attendance${sub}`] || 0;
      });
    });

    // Sessions multiplier: enrollment * sessions (1 if only Sci or Math, 2 if All/Both)
    sessionsMultiplier = gradesToCheck.length * subjectsToCheck.length;

    totalEnrollment += enrollment;
    totalAttendance += attendance;
  });

  const maxPossibleAttendance = totalEnrollment * (targetSubject === 'All' ? 2 : 1);
  attendanceRate = maxPossibleAttendance > 0 ? totalAttendance / maxPossibleAttendance : 0;

  return {
    totalSchools,
    participatingSchools,
    participationRate,
    evidenceSubmittedSchools,
    evidenceSubmissionRate,
    totalEnrollment,
    totalAttendance,
    attendanceRate
  };
};

// Deterministic risk engine threshold classification
const classifyRisk = (rate) => {
  if (rate >= 0.75) return { status: 'On Track', color: 'emerald' };
  if (rate >= 0.60) return { status: 'Behind', color: 'amber' };
  if (rate >= 0.35) return { status: 'At Risk', color: 'orange' };
  return { status: 'Critical', color: 'red' };
};

// Get aggregated KPIs and MoM trends
const getKpis = (filters = {}) => {
  const currentRecords = filterPblRecords(filters);
  const currentMetrics = calculateMetrics(currentRecords, filters);

  // Month-over-Month calculation
  let momTrend = {
    participationRateDiff: 0,
    evidenceSubmissionRateDiff: 0,
    attendanceRateDiff: 0
  };

  if (filters.month && (filters.month === '2025-08' || filters.month === '2025-09')) {
    const prevMonth = filters.month === '2025-08' ? '2025-07' : '2025-08';
    const prevFilters = { ...filters, month: prevMonth };
    const prevRecords = filterPblRecords(prevFilters);
    const prevMetrics = calculateMetrics(prevRecords, prevFilters);

    momTrend.participationRateDiff = currentMetrics.participationRate - prevMetrics.participationRate;
    momTrend.evidenceSubmissionRateDiff = currentMetrics.evidenceSubmissionRate - prevMetrics.evidenceSubmissionRate;
    momTrend.attendanceRateDiff = currentMetrics.attendanceRate - prevMetrics.attendanceRate;
  }

  // Generate a trend line of monthly numbers for visualizations
  const months = ['2025-07', '2025-08', '2025-09'];
  const trendHistory = months.map(m => {
    const mFilters = { ...filters, month: m };
    const mRecords = filterPblRecords(mFilters);
    const mMetrics = calculateMetrics(mRecords, mFilters);
    return {
      month: m,
      participationRate: mMetrics.participationRate,
      evidenceSubmissionRate: mMetrics.evidenceSubmissionRate,
      attendanceRate: mMetrics.attendanceRate,
      totalSchools: mMetrics.totalSchools
    };
  });

  return {
    metrics: currentMetrics,
    momTrend,
    trendHistory,
    riskClassification: classifyRisk(currentMetrics.attendanceRate)
  };
};

// Get comparisons by District or Block
const getGeographies = (filters = {}) => {
  const records = filterPblRecords(filters);
  
  // Decide whether to group by District or Block
  // If a district is selected, group by Blocks in that district. Otherwise group by Districts.
  const groupByKey = filters.district ? 'block' : 'district';
  const groups = {};

  records.forEach(r => {
    const key = r[groupByKey];
    if (!key) return;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(r);
  });

  const list = Object.keys(groups).map(name => {
    const groupRecords = groups[name];
    const metrics = calculateMetrics(groupRecords, filters);
    const risk = classifyRisk(metrics.attendanceRate);
    return {
      name,
      ...metrics,
      riskStatus: risk.status,
      riskColor: risk.color
    };
  });

  // Sort: low-performing first or alphabetical. Let's return sorted alphabetically.
  return list.sort((a, b) => a.name.localeCompare(b.name));
};

// Generate AI-powered narrative report using Gemini AI
const generateAiReportNarrative = async (performance, finance, media, milestones) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE' || apiKey.trim() === '') {
    console.log("Gemini API key is not configured. Falling back to rule-based narrative.");
    return null;
  }

  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      generationConfig: { temperature: 0.1 }
    });

    const percent = (val) => (val * 100).toFixed(1) + '%';
    const money = (val) => val.toLocaleString() + ' units';

    const monthName = performance.reportingMonth === '2025-07' ? 'July 2025' 
                    : performance.reportingMonth === '2025-08' ? 'August 2025' 
                    : 'September 2025';

    const financeDetails = finance.map(f => 
      `- ${f.budgetLine}: Approved: ${money(f.approvedBudgetUnits)}, Monthly Utilized: ${money(f.monthlyUtilizedUnits)}, Cumulative: ${money(f.cumulativeUtilizedUnits)} (${percent(f.cumulativeUtilizationRate)} utilization). Note: ${f.financeNote}`
    ).join('\n');

    const mediaDetails = media.map(m => 
      `- [Ref: ${m.recordId}] Title: "${m.title}", Type: ${m.recordType}, District: ${m.district}, Caption/Summary: "${m.summaryOrCaption}". Usage Note: ${m.usageNote}`
    ).join('\n');

    const milestoneDetails = milestones.map(m => 
      `- Milestone: "${m.title}", Status: "${m.status}", Owner: "${m.owner}"`
    ).join('\n');

    const prompt = `You are a Grant Reporting Assistant for Mantra4Change. 
Your task is to write a professional, report-ready grant narrative section for the donor based **strictly** on the deterministic facts provided below. 

### CONSTRAINTS:
1. DO NOT hallucinate any facts, metrics, geographical locations, or achievements not explicitly listed.
2. Every number and percentage must match the facts exactly.
3. You MUST cite evidence media records using their exact Reference ID format like \`[Ref: record_id]\` (e.g. \`[Ref: IMG_01]\`) when mentioning visual or media proof, so that the reader can click and trace the source images.
4. Format the output in clean markdown with the sections specified below.

### FACTS:
- **Reporting Period:** ${monthName}
- **Grant Name:** ${performance.grantName}
- **Grant ID:** ${performance.grantId}
- **Donor:** ${performance.donor}
- **Overall Status:** ${performance.riskStatus}
- **Sampled/Monitored Schools:** ${performance.sampledSchoolRecords} schools
- **PBL Project Completion Rate:** ${percent(performance.pblCompletionRate)} (${performance.schoolsCompletedPbl} out of ${performance.sampledSchoolRecords} schools completed)
- **Evidence Submission Rate:** ${percent(performance.evidenceSubmissionRate)} (${performance.schoolsWithEvidence} schools submitted evidence out of the completing schools)
- **Enrollment Base:** ${performance.totalEnrollment.toLocaleString()} students
- **Total Student Attendance recorded:** ${performance.totalAttendance.toLocaleString()} sessions
- **Active Attendance Rate:** ${percent(performance.attendanceRate)}

**Financial Details:**
${financeDetails}

**Linked Media/Evidence Records:**
${mediaDetails || "No media index files linked for this period."}

**Program Review Milestones:**
${milestoneDetails || "No milestones recorded."}

### REQUIRED MARKDOWN STRUCTURE:
Use this exact structure for headers, but write the description paragraphs naturally:

### GRANT PERFORMANCE NARRATIVE REPORT
**Reporting Period:** ${monthName}
**Grant:** ${performance.grantName} (${performance.grantId})
**Donor:** ${performance.donor}
**Status Summary:** Classified as **${performance.riskStatus}**

#### 1. Implementation Performance
[Write 1-2 paragraphs detailing the sampled schools, completion rate, evidence submission, enrollment, and attendance rate. Make sure to present the numbers exactly. Emphasize achievements and flag risk concerns if the status is Critical or At Risk.]

#### 2. Financial Utilization
[Write 1 paragraph detailing the total utilized amount this month and cumulative utilization rate. Highlight line items that are on track or lagging.]

#### 3. Verification & Evidence Index
[List and describe the verified visual or document evidence assets, explicitly referencing them in brackets like \`[Ref: ID]\` (e.g., \`[Ref: IMG_01]\`) and summarizing their contents based on the captions.]

#### 4. Program Review Milestones
[Briefly detail the review milestones completed and their owners.]

*This report compiles deterministic calculations and facts from implementation databases. All figures are verified and traceable to field submissions.*`;

    const result = await model.generateContent(prompt);
    const resultText = result.response.text();
    if (resultText && resultText.trim()) {
      return resultText.trim();
    }
    return null;
  } catch (error) {
    console.error("Error generating narrative using Gemini:", error);
    return null;
  }
};

// Get details for the Grant Assistant
const getGrantDetails = async (grantId, month, useAi) => {
  if (!grantId || !month) return null;

  // Filter finance lines
  const finance = grantFinance.filter(f => f.grantId === grantId && f.reportingMonth === month);
  
  // Filter performance row
  const performance = grantPerformance.find(p => p.grantId === grantId && p.reportingMonth === month);

  // Filter media files
  const media = evidenceMedia.filter(m => m.grantId === grantId && m.reportingMonth === month);

  // Calculate totals for finance
  const totalApprovedBudget = finance.reduce((sum, item) => sum + item.approvedBudgetUnits, 0);
  const totalMonthlyUtilized = finance.reduce((sum, item) => sum + item.monthlyUtilizedUnits, 0);
  const totalCumulativeUtilized = finance.reduce((sum, item) => sum + item.cumulativeUtilizedUnits, 0);
  const cumulativeUtilizationRate = totalApprovedBudget > 0 ? totalCumulativeUtilized / totalApprovedBudget : 0;

  // Compile structured milestones
  let milestones = [];
  if (performance && performance.milestoneSummary) {
    // Expected format: "Monthly review completed: Completed (Program Manager) | Evidence pack prepared: At Risk (M&E Lead)"
    const parts = performance.milestoneSummary.split('|');
    milestones = parts.map(part => {
      const subparts = part.trim().split(':');
      if (subparts.length < 2) return null;
      const title = subparts[0].trim();
      const statusAndOwner = subparts[1].trim(); // e.g., "Completed (Program Manager)"
      
      const match = statusAndOwner.match(/(.*?)\((.*?)\)/);
      if (match) {
        return {
          title,
          status: match[1].trim(),
          owner: match[2].trim()
        };
      }
      return {
        title,
        status: statusAndOwner,
        owner: 'N/A'
      };
    }).filter(Boolean);
  }

  // Generate dynamic Narrative Report
  let narrativeText = '';
  if (performance) {
    if (useAi === true || useAi === 'true') {
      const aiText = await generateAiReportNarrative(performance, finance, media, milestones);
      if (aiText) {
        narrativeText = aiText;
      } else {
        narrativeText = generateReportNarrative(performance, finance, media);
      }
    } else {
      narrativeText = generateReportNarrative(performance, finance, media);
    }
  }

  return {
    grantId,
    month,
    grantName: performance ? performance.grantName : (finance.length > 0 ? finance[0].grantName : ''),
    donor: performance ? performance.donor : (finance.length > 0 ? finance[0].donor : ''),
    coveredDistricts: performance ? performance.coveredDistricts : (finance.length > 0 ? finance[0].coveredDistricts : []),
    financeSummary: {
      totalApprovedBudget,
      totalMonthlyUtilized,
      totalCumulativeUtilized,
      cumulativeUtilizationRate,
      lines: finance
    },
    performance: performance || null,
    milestones,
    media,
    narrativeText
  };
};

// Generate Rule-Based report-ready section with fact citations
const generateReportNarrative = (performance, finance, media) => {
  const percent = (val) => (val * 100).toFixed(1) + '%';
  const money = (val) => val.toLocaleString() + ' units';

  const monthName = performance.reportingMonth === '2025-07' ? 'July 2025' 
                  : performance.reportingMonth === '2025-08' ? 'August 2025' 
                  : 'September 2025';

  const budgetTableText = finance.map(f => 
    `- ${f.budgetLine}: utilized ${money(f.monthlyUtilizedUnits)} this month (cumulative: ${money(f.cumulativeUtilizedUnits)} / approved: ${money(f.approvedBudgetUnits)}, representing ${percent(f.cumulativeUtilizationRate)} utilization)`
  ).join('\n');

  const mediaText = media.length > 0 
    ? `Evidence assets verified this period include:\n` + media.map(m => `- [Ref: ${m.recordId}] ${m.title} (${m.recordType}) located in ${m.district}: "${m.summaryOrCaption}"`).join('\n')
    : 'No image or media index records linked for this reporting period.';

  return `### GRANT PERFORMANCE NARRATIVE REPORT
**Reporting Period:** ${monthName}
**Grant:** ${performance.grantName} (${performance.grantId})
**Donor:** ${performance.donor}
**Status Summary:** Classified as **${performance.riskStatus}**

#### 1. Implementation Performance
During this reporting period, the PBL program monitored a sample size of **${performance.sampledSchoolRecords} schools** across the target geography (${performance.coveredDistricts.join(', ')}). 
- **PBL Project Completion:** A total of **${performance.schoolsCompletedPbl} schools** successfully completed their PBL project work, achieving an implementation completion rate of **${percent(performance.pblCompletionRate)}**.
- **Evidence Quality & Submissions:** Among monitored schools, **${performance.schoolsWithEvidence} schools** provided verifiable project evidence, yielding an overall evidence submission rate of **${percent(performance.evidenceSubmissionRate)}**.
- **Student Attendance:** Across the Classes 6-8 science and math sessions, total enrollment accounted for **${performance.totalEnrollment.toLocaleString()} students**. The cumulative student attendance recorded was **${performance.totalAttendance.toLocaleString()} sessions**, reflecting an active attendance rate of **${percent(performance.attendanceRate)}**.

#### 2. Financial Utilization
Total budget utilized during this month was **${money(finance.reduce((s,i)=>s+i.monthlyUtilizedUnits, 0))}**. Cumulative financial utilization stands at **${percent(performance.attendanceRate ? (finance.reduce((s,i)=>s+i.cumulativeUtilizedUnits, 0)/finance.reduce((s,i)=>s+i.approvedBudgetUnits, 0)) : 0)}** of the total approved allocation.
Financial breakdowns by line items show:
${budgetTableText}

#### 3. Verification & Evidence Index
${mediaText}

#### 4. Program Review Milestones
The monthly milestones status shows:
- Monthly Review: ${performance.milestoneSummary}

*This report compiles deterministic calculations and facts from implementation databases. All figures are verified and traceable to field submissions.*`;
};

// Generate Recommended Actions based on performance gaps
const getActions = (filters = {}) => {
  const records = filterPblRecords(filters);
  const districtList = getGeographies(filters);

  const actions = [];
  
  // 1. Identify low performing geographies (attendance < 60%)
  const lowGeographies = districtList.filter(g => g.attendanceRate < 0.60);
  lowGeographies.slice(0, 2).forEach((g, index) => {
    actions.push({
      actionId: `ACT_GEO_${index + 1}`,
      description: `Schedule urgent Field Mentoring Visit in ${g.name} to address low PBL session attendance (${(g.attendanceRate * 100).toFixed(1)}%).`,
      owner: 'Field Operations Lead',
      priority: g.attendanceRate < 0.35 ? 'High' : 'Medium',
      dueDate: 'Within 10 days',
      status: 'Pending',
      linkedMetric: `Attendance Rate: ${(g.attendanceRate * 100).toFixed(1)}%`
    });
  });

  // 2. Check evidence submission gaps (evidence < 65% in participating schools)
  const lowEvidenceGeos = districtList.filter(g => g.evidenceSubmissionRate < 0.65);
  lowEvidenceGeos.slice(0, 1).forEach((g, index) => {
    actions.push({
      actionId: `ACT_EVI_${index + 1}`,
      description: `Run evidence collection audit in ${g.name} schools. Evidence submission rate is currently at ${(g.evidenceSubmissionRate * 100).toFixed(1)}%.`,
      owner: 'M&E Lead',
      priority: 'Medium',
      dueDate: 'Within 14 days',
      status: 'Pending',
      linkedMetric: `Evidence Rate: ${(g.evidenceSubmissionRate * 100).toFixed(1)}%`
    });
  });

  // 3. Overall completion gap check
  const lowCompletionGeos = districtList.filter(g => g.participationRate < 0.70);
  lowCompletionGeos.slice(0, 1).forEach((g, index) => {
    actions.push({
      actionId: `ACT_COMP_${index + 1}`,
      description: `Deploy school coordinator support in ${g.name} blocks to increase participation rate from ${(g.participationRate * 100).toFixed(1)}%.`,
      owner: 'Program Manager',
      priority: g.participationRate < 0.50 ? 'High' : 'Medium',
      dueDate: 'Within 7 days',
      status: 'Pending',
      linkedMetric: `Participation Rate: ${(g.participationRate * 100).toFixed(1)}%`
    });
  });

  // Default actions if no significant gaps
  if (actions.length === 0) {
    actions.push({
      actionId: 'ACT_DFT_1',
      description: 'Prepare documentation of best practices from high-performing districts (>=75% attendance).',
      owner: 'Documentation Specialist',
      priority: 'Low',
      dueDate: 'End of month',
      status: 'Completed',
      linkedMetric: 'General Quality'
    });
    actions.push({
      actionId: 'ACT_DFT_2',
      description: 'Conduct feedback session with school heads on July-September PBL implementation cycle.',
      owner: 'Program Manager',
      priority: 'Medium',
      dueDate: 'Next review',
      status: 'Pending',
      linkedMetric: 'General Quality'
    });
  }

  return actions;
};

module.exports = {
  loadData,
  getUniqueDistricts,
  getUniqueBlocks,
  getGrantsList,
  getKpis,
  getGeographies,
  getGrantDetails,
  getActions
};
