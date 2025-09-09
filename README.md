# Untitled

1.models/projects.js

```jsx
const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  id: { type: String, required: true },
  seq: { type: Number, default: 0 }
});

const Counter = mongoose.model('Counter', counterSchema);

const SupplierSchema = new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId, auto: true }, 
  supplierCode: { type: String, required: true },
  supplierName: { type: String, required: true },
  quota: { type: Number, default: 0 },
  clickQuota: { type: Number, default: 0 },
  cpi: { type: Number, default: 0 },
  supplierProjectId: { type: String },
  supplierUrl: { type: String },
  offerId: { type: String, unique: true, sparse: true }, 
  testLink: { type: Boolean, default: false },
  allowTraffic: { type: Boolean, default: true },
  security: { type: Boolean, default: false },
  reAttempt: { type: Boolean, default: false },
  api: { type: Boolean, default: false },
  apiUrl: { type: String }, 
  apiKey: { type: String },
  secretKey: { type: String }, 
  apiBody: { type: String },
  status: { type: String, enum: ['active', 'inactive', 'pending'], default: 'active' },
   redirectType: { 
    type: String, 
    enum: ['static', 'dynamic'], 
    default: 'static' 
  },
  dynamicRedirects: {
    completeUrl: String,
    terminateUrl: String,
    overQuotaUrl: String,
    qualityTermUrl: String,
    surveyCloseUrl: String
  },
  
  completeUrl: { type: String },
  terminateUrl: { type: String },
  overQuotaUrl: { type: String },
  qualityTermUrl: { type: String },
  surveyCloseUrl: { type: String },
  metrics: { 
    totalStarts: { type: Number, default: 0 },
    completes: { type: Number, default: 0 },
    terminates: { type: Number, default: 0 },
    overQuota: { type: Number, default: 0 },
    qualityTerm: { type: Number, default: 0 },
    dropOut: { type: Number, default: 0 },
    reconciled: { type: Number, default: 0 }
  }
});

  //here we can add toluna config andar wave id wgerah

const projectSchema = new mongoose.Schema({
  projectType: {
    type: String,
    enum: ['single', 'group'],
    default: 'single'
  },
  isApiProject: { 
    type: Boolean, 
    default: false,
    index: true  
  },
  apiProjectData: {
    originalSurveyId: String,
    tolunaQuotaId: String,
    externalServiceUrl: String,
    lastSyncedAt: Date
  },
 
  projectCode: {
    type: String,
    required: false,
    unique: true
  },
  projectName: {
    type: String,
    required: true,
    trim: true
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client'
  },
  client: String,
  clientCode: String,
  projectManager: String,
  projectCategory: {
    type: String,
    enum: ['B2B', 'B2C', 'HEALTHCARE'],
    default: 'B2B'
  },
  country: {
    type: String,
    required: function() {
      return this.projectType === 'single';
    }
  },
  language: {
    type: String,
    required: function() {
      return this.projectType === 'single';
    }
  },
  description: { type: String, trim: true },
  
  
  loi: { type: Number, required: true },
  LOI: { type: Number },
  ir: { type: Number, required: true },
  IR: { type: Number },
  sampleSize: { type: Number, required: true, default: 0 },
  clickQuota: { type: Number, default: 0 },
  currency: { type: String, required: true, default: 'USD' },
  projectCPI: { type: Number, required: true },
  supplierCPI: { type: Number, default: 0 },
  
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  
  
  filters: {
    preScreen: { type: Boolean, default: false },
    exclude: { type: Boolean, default: false },
    tSign: { type: Boolean, default: false },
    geoLocation: { type: Boolean, default: true },
    captcha: { type: Boolean, default: false },
    reInvite: { type: Boolean, default: false },
    uniqueIP: { type: Boolean, default: true },
    uniqueIPCount: { type: Number, default: 1, min: 1, max: 10 },
    pii: { type: Boolean, default: false },
    reRoute: { type: Boolean, default: false },
    speeder: { type: Boolean, default: true },
    centryLOI: { type: Boolean, default: false },
    // speederCount: { type: Number, default: 1, min: 1, max: 60 }, 
    dynamicThanksUrl: { type: Boolean, default: false }
  },
  
  deviceFilter: {
    mobile: { type: Boolean, default: true },
    tablet: { type: Boolean, default: true },
    desktop: { type: Boolean, default: true }
  },
  
  // Links
  surveyLinks: {
    linkType: { type: String, enum: ['single', 'multi'], default: 'single' },
    liveLink: String,
    testLink: String,
    variableMapping: { type: Boolean, default: false },
    externalLinkId: String, 
  generatedAt: Date,
  generatedBy: String 
  },
  tolunaConfig: {
    surveyId: String,
    quotaId: String,
    waveId: String,
    // panelGuid: String,
    country: String
  },
  

  preScreenConfig: {
    enabled: { type: Boolean, default: false },
    templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'PreScreenTemplate' },
    templateName: { type: String },
    redirectAfterSubmission: { type: Boolean, default: true }
  },

preScreenResponses: [{
  identifier: String,
  hashedIdentifier: String,
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'PreScreenTemplate' },
  responses: [{
    questionId: String,
    questionText: String,
    answer: String,
    answeredAt: Date
  }],
  submittedAt: Date,
  proceeded: Boolean,
  userIP: String,
  userAgent: String,
  isTest: { type: Boolean, default: false }
}],

  redirectLinks: {
    completeStatus: String,
    terminateStatus: String,
    overQuotaStatus: String,
    qualityTermStatus: String,
    surveyCloseStatus: String
  },
  
  postbackLinks: {
    postbackURL: String,
    postbackActiveURL: String
  },
  
  projectLinks: {
    live: String,
    test: String
  },
  
  suppliers: [SupplierSchema], 
  
  childProjects: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  }],
  parentProject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  },
  
  status: {
    type: String,
    enum: ['active', 'rfq', 'inactive', 'invoiced', 'closed', 'tracker'],
    default: 'rfq'
  },
  
  
  metrics: {
    totalStarts: { type: Number, default: 0 },
    completes: { type: Number, default: 0 },
    terminates: { type: Number, default: 0 },
    overQuota: { type: Number, default: 0 },
    qualityTerm: { type: Number, default: 0 },
    surveyClose: { type: Number, default: 0 },
    dropOuts: { type: Number, default: 0 },
    uniqueClicks: { type: Number, default: 0 },
    todayClicks: { type: Number, default: 0 },
    todayCompletes: { type: Number, default: 0 },
    lastCompleteDate: { type: Date },
    averageLOI: { type: Number, default: 0 },
    totalLoiSum: { type: Number, default: 0 }, 
    lastUpdated: { type: Date, default: Date.now },
    
    testStarts: { type: Number, default: 0 },
    testCompletes: { type: Number, default: 0 },
    testOverQuotas: { type: Number, default: 0 },
    testQualityTerms: { type: Number, default: 0 },
    testSurveyCloses: { type: Number, default: 0 },
    testTerminates: { type: Number, default: 0 },
    testDropOuts: { type: Number, default: 0 }
  },
  
  
  openForMapping: { type: Boolean, default: true },
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  securitySettings: {
    enableFraudDetection: { type: Boolean, default: true },
    maxRiskScore: { type: Number, default: 70 },
    enableIPValidation: { type: Boolean, default: true }
  }
}, {
  timestamps: false 
});

projectSchema.pre('save', async function(next) {
  try {
    
    if (!this.projectCode) {
      
      if (this.parentProject) {
        const parent = await Project.findById(this.parentProject);
        if (!parent) throw new Error('Parent project not found');

        
        const children = await Project.find({ parentProject: parent._id });
        const maxIndex = children.reduce((max, child) => {
          if (child.projectCode.startsWith(parent.projectCode)) {
            const childIndex = parseInt(child.projectCode.slice(-2), 10) || 0;
            return Math.max(max, childIndex);
          }
          return max;
        }, 0);

        
        this.projectCode = parent.projectCode + (maxIndex + 1).toString().padStart(2, '0');
      } 
      
      else {
        const counter = await Counter.findOneAndUpdate(
          { id: 'projectCode' },
          { $inc: { seq: 1 } },
          { new: true, upsert: true }
        );
        this.projectCode = `ZEPR${counter.seq.toString().padStart(4, '0')}`;
      }
    }

    
    if (this.loi !== undefined && this.LOI === undefined) this.LOI = this.loi;
    if (this.ir !== undefined && this.IR === undefined) this.IR = this.ir;
    if (this.LOI !== undefined && this.loi === undefined) this.loi = this.LOI;
    if (this.IR !== undefined && this.ir === undefined) this.ir = this.IR;

    
    this.updatedAt = new Date();
    if (this.isNew) this.createdAt = new Date();
    
    next();
  } catch (error) {
    next(error);
  }
});

const surveyResponseSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  respondentId: String,
  status: { type: String, enum: ['complete', 'terminate', 'overquota', 'qualityterm', 'surveyclose'] },
  answers: [{
    questionId: String,
    answer: String
  }],
  startTime: Date,
  endTime: Date,
  duration: Number,
  supplierCode: String,
  clickTrackingId: { type: mongoose.Schema.Types.ObjectId, ref: 'ClickTracking' },
  ipAddress: String,
  userAgent: String,
  isTestMode: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Updated ClickTracking model with optimized indexes
const clickTrackingSchema = new mongoose.Schema({
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true 
  },
  supplierCode: String,
  userId: String,
  ipAddress: String,
  userAgent: String,
  sessionId: String,
  fingerprint: {
    type: String,
    required: true,
    index: true,
    maxlength: 64 
  },
  referrer: String,
  isUnique: { type: Boolean, default: true },
  isTestMode: { type: Boolean, default: false },
  clickedAt: { type: Date, default: Date.now }
});

// Add optimized indexes for ClickTracking
clickTrackingSchema.index({ ipAddress: 1, projectId: 1, clickedAt: 1 });
clickTrackingSchema.index({ projectId: 1, sessionId: 1, clickedAt: 1 });
clickTrackingSchema.index({ fingerprint: 1, projectId: 1, clickedAt: 1 });

const dailyMetricsSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  date: { type: Date, required: true },
  metrics: {
    uniqueClicks: { type: Number, default: 0 },
    totalClicks: { type: Number, default: 0 },
    completes: { type: Number, default: 0 },
    terminates: { type: Number, default: 0 },
    overQuota: { type: Number, default: 0 },
    qualityTerm: { type: Number, default: 0 }
  },
  supplierBreakdown: [{
    supplierCode: String,
    uniqueClicks: { type: Number, default: 0 },
    completes: { type: Number, default: 0 }
  }],
  updatedAt: { type: Date, default: Date.now }
});

const Project = mongoose.model('Project', projectSchema);
const SurveyResponse = mongoose.model('SurveyResponse', surveyResponseSchema);
const ClickTracking = mongoose.model('ClickTracking', clickTrackingSchema);
const DailyMetrics = mongoose.model('DailyMetrics', dailyMetricsSchema);

module.exports = { Project, SurveyResponse, ClickTracking, DailyMetrics, Counter };

```

2.models/question.js

```jsx
const mongoose = require('mongoose');
 
const optionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true
  },
  isCorrect: {
    type: Boolean,
    default: false
  }
});
 
const questionSchema = new mongoose.Schema({
  country: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true
  },
  controlType: {
    type: String,
    required: true,
    enum: ['Single Select', 'Multi Select', 'Text Input', 'Number Input', 'Rating Scale','Date Input']
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  questionText: {
    type: String,
    required: true,
    trim: true
  },
  options: [optionSchema],
  isRequired: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});
 
questionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});
 
module.exports = mongoose.model('Question', questionSchema);
```

3.routes/index.js

```jsx
// routes/index.js
const express = require('express');
const router = express.Router();

// Your existing routes
router.use('/clients', require('./clients'));
router.use('/projects', require('./projects'));
router.use('/suppliers', require('./supplier'));
router.use('/landing', require('./landing'));
router.use('/advertisements', require('./advertisements'));
router.use('/Campaign', require('./campaign'));
router.use('/dashboard', require('./dashboardRoutes'));
router.use('/revenue', require('./revenue'));
router.use('/pre-screens', require('./preScreenRoutes'));
router.use('/reports', require('./reports'));
router.use('/client-reports', require('./clientReports'));

router.use('/tolunaapi', require('./tolunaapi'));

router.use('/toluna', require('./toluna')); 
router.use('/pre-screen-templates', require('./preScreenTemplateRoutes'));
// router.use('/prescreen', require('./prescreenRoutes'));
router.use('/prescreen', require('./prescreen'));
// Update your test route to show all routes
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'API routes are working',
    timestamp: new Date().toISOString(),
    availableRoutes: [
      '/api/clients',
      '/api/projects', 
      '/api/suppliers',
      '/api/advertisements',
      '/api/tolunaapi',  
      '/api/toluna',
      '/api/prescreen',
      '/api/test'
    ]
  });
});

module.exports = router;
```

1. prescreen.js route

```jsx
// routes/prescreen.js
const express = require('express');
const router = express.Router();
const { Project } = require('../models/Project');
const PreScreenTemplate = require('../models/PreScreenTemplate');
const Question = require('../models/Question');
const crypto = require('crypto');
// Add this at the top of your routes, before your GET route
const axios = require('axios');

// Add these functions to your prescreen.js
const getPanelGuid = (country) => {
  const panelGuids = {
    'United States': process.env.TOLUNA_US_PANEL_GUID,
    'United Kingdom': process.env.TOLUNA_UK_PANEL_GUID
  };
  return panelGuids[country];
};

const registerTolunaMember = async (memberCode, panelGuid, country, memberData = {}) => {
  try {
    const url = 'https://training.ups.toluna.com/IntegratedPanelService/api/Respondent';
    
    const countryData = {
      'United States': {
        birthDate: "1992-06-21", 
        postalCode: "10001"
      },
      'United Kingdom': {
        birthDate: "1992-06-21", 
        postalCode: "SW1A 1AA"  
      }
    };
    
    const finalMemberData = {
      PartnerGUID: panelGuid,
      MemberCode: memberCode,
      BirthDate: memberData.dob || countryData[country]?.birthDate || "1992-06-21",
      PostalCode: memberData.postal || countryData[country]?.postalCode || "10001",
      IsActive: true,
      IsTest: true
    };

    console.log(`Registering Toluna member: ${memberCode}`);
    
    const response = await axios.post(url, finalMemberData, {
      headers: {
        'Accept': 'application/json;version=2.0',
        'Content-Type': 'application/json;version=2.0'
      },
      timeout: 30000
    });

    console.log(`Member registration status: ${response.status}`);
    return { success: true, memberCode };
  } catch (error) {
    console.error('Toluna member registration error:', error.response?.data || error.message);
    return { success: false, error: error.response?.data || error.message };
  }
};

const updateMemberDemographics = async (memberCode, panelGuid, memberData = {}) => {
  try {
    const url = 'https://training.ups.toluna.com/IntegratedPanelService/api/Respondent';
    
    let genderAnswerId = 2000247; // Default to Male
    if (memberData.gender) {
      const genderLower = memberData.gender.toLowerCase();
      if (genderLower.includes('female') || genderLower.includes('woman')) {
        genderAnswerId = 2000248; // Female
      }
    }
    
    let ageAnswerId = 2006352; // Default: 25-34
    if (memberData.dob) {
      const birthYear = new Date(memberData.dob).getFullYear();
      const currentYear = new Date().getFullYear();
      const age = currentYear - birthYear;
      
      if (age >= 18 && age <= 24) {
        ageAnswerId = 2006351;
      } else if (age >= 25 && age <= 34) {
        ageAnswerId = 2006352;
      } else if (age >= 35 && age <= 44) {
        ageAnswerId = 2006353;
      } else if (age >= 45 && age <= 54) {
        ageAnswerId = 2006354;
      } else if (age >= 55 && age <= 64) {
        ageAnswerId = 2006355;
      } else if (age >= 65) {
        ageAnswerId = 2006356;
      }
    }
    
    const updateData = {
      PartnerGUID: panelGuid,
      MemberCode: memberCode,
      AnsweredQuestions: [
        {
          QuestionID: 1001007,
          AnswerID: genderAnswerId
        },
        {
          QuestionID: 1001538,
          AnswerID: ageAnswerId
        }
      ]
    };

    const response = await axios.put(url, updateData, {
      headers: {
        'Accept': 'application/json;version=2.0',
        'Content-Type': 'application/json;version=2.0'
      },
      timeout: 30000
    });

    return { success: true };
  } catch (error) {
    console.error('Toluna demographics error:', error.response?.data || error.message);
    return { success: false, error: error.response?.data || error.message };
  }
};

const generateSurveyInvite = async (memberCode, quotaId, panelGuid) => {
  try {
    const baseUrl = process.env.TOLUNA_IP_ES_URL || 'https://training.ups.toluna.com/IPExternalSamplingService';
    const url = `${baseUrl}/ExternalSample/${panelGuid}/${memberCode}/Invite/${quotaId}`;
    
    const response = await axios.get(url, {
      headers: {
        'API_AUTH_KEY': process.env.TOLUNA_API_KEY,
        'Accept': 'application/json;version=2.0',
        'Content-Type': 'application/json;version=2.0'
      },
      timeout: 30000
    });
    
    if (!response.data.URL) {
      throw new Error('Invalid response: missing URL field');
    }
    
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Toluna invite generation error:', error.response?.data || error.message);
    return { success: false, error: error.response?.data || error.message };
  }
};
router.options('/:projectId/:identifier', (req, res) => {
    res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.status(200).send();
  });
// Get available templates for a project
router.get('/project/:projectId/templates', async (req, res) => {
  try {
    const templates = await PreScreenTemplate.find()
      .populate('questions')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: templates
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch templates' }
    });
  }
});

// Assign prescreen template to project
router.post('/project/:projectId/configure', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { enabled, templateId, templateName } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { message: 'Project not found' }
      });
    }

    // Verify template exists if enabling
    if (enabled && templateId) {
      const template = await PreScreenTemplate.findById(templateId);
      if (!template) {
        return res.status(404).json({
          success: false,
          error: { message: 'Template not found' }
        });
      }
    }

    // Update project prescreen config
    project.preScreenConfig = {
      enabled: enabled,
      templateId: enabled ? templateId : null,
      templateName: enabled ? templateName : null,
      redirectAfterSubmission: true
    };

    await project.save();

    res.json({
      success: true,
      data: project.preScreenConfig
    });
  } catch (error) {
    console.error('Error configuring prescreen:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to configure prescreen' }
    });
  }
});

// Serve prescreen form to user
router.get('/:projectId/:identifier', async (req, res) => {
    console.log('=== PRESCREEN DEBUG ===');
    console.log('Request params:', req.params);
    console.log('Request query:', req.query);
    
    try {
      const { projectId, identifier } = req.params;
      const isTest = req.query.test === 'true';
  
      const project = await Project.findById(projectId)
        .populate({
          path: 'preScreenConfig.templateId',
          populate: {
            path: 'questions'
          }
        });
  
      console.log('Project found:', !!project);
      
      if (!project) {
        console.log('❌ Project not found');
        return res.status(404).json({
          success: false,
          error: { message: 'Project not found' }
        });
      }
  
      console.log('Project preScreenConfig:', JSON.stringify(project.preScreenConfig, null, 2));
      console.log('Is prescreen enabled?', project.preScreenConfig?.enabled);
  
      if (!project.preScreenConfig?.enabled) {
        console.log('❌ Prescreen not enabled, redirecting to survey');
        let surveyUrl;
        if (project.isApiProject && project.tolunaConfig) {
          surveyUrl = `/api/toluna/survey/start?pid=${projectId}&zid=${identifier}${isTest ? '&test=true' : ''}`;
        } else {
          surveyUrl = `/survey?pid=${projectId}&zid=${identifier}${isTest ? '&test=true' : ''}`;
        }
        
        return res.json({
          success: true,
          redirect: true,
          redirectUrl: surveyUrl
        });
      }
  
      console.log('✅ Prescreen is enabled');
      const template = project.preScreenConfig.templateId;
      console.log('Template found:', !!template);
      
      if (!template) {
        return res.status(404).json({
          success: false,
          error: { message: 'PreScreen template not found' }
        });
      }
  
      console.log('Template details:', {
        id: template._id,
        name: template.name,
        questionCount: template.questions?.length || 0
      });
  
      // Check for existing responses
      const hashedIdentifier = crypto.createHash('sha256').update(identifier).digest('hex');
      const existingResponse = project.preScreenResponses?.find(
        response => response.hashedIdentifier === hashedIdentifier && response.proceeded === true
      );
  
      if (existingResponse) {
        console.log('User already completed prescreen, redirecting to survey');
        let surveyUrl;
        if (project.isApiProject && project.tolunaConfig) {
          surveyUrl = `/api/toluna/survey/start?pid=${projectId}&zid=${identifier}${isTest ? '&test=true' : ''}`;
        } else {
          surveyUrl = `/survey?pid=${projectId}&zid=${identifier}${isTest ? '&test=true' : ''}`;
        }
        
        return res.json({
          success: true,
          redirect: true,
          redirectUrl: surveyUrl
        });
      }
  
      // Send the prescreen data
      console.log('About to send response to frontend...');
  
      res.json({
        success: true,
        data: {
          project: {
            _id: project._id,
            projectName: project.projectName,
            projectCode: project.projectCode,
            isApiProject: project.isApiProject,
            tolunaConfig: project.tolunaConfig
          },
          template: {
            _id: template._id,
            name: template.name,
            description: template.description,
            questions: template.questions,
            pageSize: template.pageSize
          },
          identifier: identifier,
          isTest: isTest
        }
      });
  
      console.log('✅ Response sent successfully!');
  
    } catch (error) {
      console.error('Error serving prescreen:', error);
      res.status(500).json({
        success: false,
        error: { message: 'Failed to load prescreen: ' + error.message }
      });
    }
  });
  
  // Handle prescreen form submission
// In your prescreen POST route, replace the complex redirect logic with this:
// Simple prescreen POST route:
// Update the POST submission route
// router.post('/:projectId/:identifier/submit', async (req, res) => {
//     try {
//       const { projectId, identifier } = req.params;
//       const { responses, isTest } = req.body;
  
//       const project = await Project.findById(projectId);
//       if (!project) {
//         return res.status(404).json({
//           success: false,
//           error: { message: 'Project not found' }
//         });
//       }
  
//       // Extract member data from responses (don't store in DB)
//       const memberData = {};
      
//       responses.forEach(response => {
//         const questionText = response.questionText.toLowerCase();
        
//         if (questionText.includes('date of birth') || questionText.includes('birth date') || questionText.includes('dob')) {
//           memberData.dob = response.answer;
//         }
        
//         if (questionText.includes('postal code') || questionText.includes('zip code') || questionText.includes('postcode')) {
//           memberData.postal = response.answer;
//         }
        
//         if (questionText.includes('gender')) {
//           memberData.gender = response.answer;
//         }
//       });
  
//       // Build survey URL with member data as query parameters
//       let surveyUrl = isTest ? project.surveyLinks.testLink : project.surveyLinks.liveLink;
      
//       if (surveyUrl) {
//         const url = new URL(surveyUrl.replace('[identifier]', identifier), 'http://localhost:5001');
//         if (memberData.dob) url.searchParams.set('dob', memberData.dob);
//         if (memberData.postal) url.searchParams.set('postal', memberData.postal);
//         if (memberData.gender) url.searchParams.set('gender', memberData.gender);
        
//         surveyUrl = url.toString();
//       }
  
//       res.json({
//         success: true,
//         data: {
//           message: 'PreScreen completed successfully',
//           redirectUrl: surveyUrl
//         }
//       });
//     } catch (error) {
//       console.error('Error submitting prescreen:', error);
//       res.status(500).json({
//         success: false,
//         error: { message: 'Failed to submit prescreen responses' }
//       });
//     }
//   });
router.post('/:projectId/:identifier/submit', async (req, res) => {
  try {
    const { projectId, identifier } = req.params;
    const { responses, isTest } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { message: 'Project not found' }
      });
    }

    // Extract member data from responses
    const memberData = {};
    
    responses.forEach(response => {
      const questionText = response.questionText.toLowerCase();
      
      if (questionText.includes('date of birth') || questionText.includes('birth date') || questionText.includes('dob')) {
        memberData.dob = response.answer;
      }
      
      if (questionText.includes('postal code') || questionText.includes('zip code') || questionText.includes('postcode')) {
        memberData.postal = response.answer;
      }
      
      if (questionText.includes('gender')) {
        memberData.gender = response.answer;
      }
    });

    // For API projects, create Toluna member and get invite URL directly
    if (project.isApiProject && project.tolunaConfig) {
      // Use the functions defined at the top of this file - NO IMPORT NEEDED
      const panelGuid = getPanelGuid(project.country);
      const memberCode = identifier; // Use the identifier as member code
      const quotaId = project.tolunaConfig.quotaId;
      
      // Step 1: Register member with prescreen data
      const registrationResult = await registerTolunaMember(memberCode, panelGuid, project.country, memberData);
      if (!registrationResult.success) {
        return res.status(500).json({
          success: false,
          error: { message: 'Failed to register member: ' + registrationResult.error }
        });
      }

      // Step 2: Add demographics
      const demographicsResult = await updateMemberDemographics(memberCode, panelGuid, memberData);
      if (!demographicsResult.success) {
        console.warn('Demographics update failed:', demographicsResult.error);
      }

      // Step 3: Generate invite URL
      const inviteResult = await generateSurveyInvite(memberCode, quotaId, panelGuid);
      if (!inviteResult.success) {
        return res.status(500).json({
          success: false,
          error: { message: 'Failed to generate invite: ' + inviteResult.error }
        });
      }

      // Return the Toluna invite URL
      return res.json({
        success: true,
        data: {
          message: 'PreScreen completed successfully',
          redirectUrl: inviteResult.data.URL // Direct Toluna invite URL
        }
      });
    }

    // For non-API projects, use regular survey links
    let surveyUrl = isTest ? project.surveyLinks.testLink : project.surveyLinks.liveLink;
    
    if (surveyUrl) {
      const url = new URL(surveyUrl.replace('[identifier]', identifier), 'http://localhost:5001');
      if (memberData.dob) url.searchParams.set('dob', memberData.dob);
      if (memberData.postal) url.searchParams.set('postal', memberData.postal);
      if (memberData.gender) url.searchParams.set('gender', memberData.gender);
      
      surveyUrl = url.toString();
    }

    res.json({
      success: true,
      data: {
        message: 'PreScreen completed successfully',
        redirectUrl: surveyUrl
      }
    });
  } catch (error) {
    console.error('Error submitting prescreen:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to submit prescreen responses' }
    });
  }
});
// Get prescreen analytics for a project
router.get('/project/:projectId/analytics', async (req, res) => {
  try {
    const { projectId } = req.params;
    
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { message: 'Project not found' }
      });
    }

    const responses = project.preScreenResponses || [];
    const analytics = {
      totalResponses: responses.length,
      completedResponses: responses.filter(r => r.proceeded).length,
      testResponses: responses.filter(r => r.isTest).length,
      liveResponses: responses.filter(r => !r.isTest).length,
      averageCompletionTime: 0, // Can be calculated if you track start time
      responsesByDate: {} // Group responses by date
    };

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Error fetching prescreen analytics:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch analytics' }
    });
  }
});

module.exports = router;

```

prescreenroutes.js

```jsx

const express = require('express');
const router = express.Router();
const { Project } = require('../models/Project');
const PreScreenTemplate = require('../models/PreScreenTemplate');
const Question = require('../models/Question');
const crypto = require('crypto');

// ===== QUESTION ROUTES =====

// GET all questions
router.get('/', async (req, res) => {
  try {
    const questions = await Question.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      data: questions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: error.message }
    });
  }
});

// GET a specific question
router.get('/:id', async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({
        success: false,
        error: { message: 'Question not found' }
      });
    }
    res.json({
      success: true,
      data: question
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: error.message }
    });
  }
});

// POST a new question
router.post('/', async (req, res) => {
  try {
    const question = new Question(req.body);
    const savedQuestion = await question.save();
    res.status(201).json({
      success: true,
      data: savedQuestion
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: { message: error.message }
    });
  }
});

// PUT/update a question
router.put('/:id', async (req, res) => {
  try {
    const question = await Question.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!question) {
      return res.status(404).json({
        success: false,
        error: { message: 'Question not found' }
      });
    }
    res.json({
      success: true,
      data: question
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: { message: error.message }
    });
  }
});

// DELETE a question
router.delete('/:id', async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) {
      return res.status(404).json({
        success: false,
        error: { message: 'Question not found' }
      });
    }
    res.json({
      success: true,
      data: { message: 'Question deleted successfully' }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: error.message }
    });
  }
});

// ===== EXISTING PRESCREEN ROUTES =====

// Add this at the top of your routes, before your GET route
router.options('/:projectId/:identifier', (req, res) => {
    res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.status(200).send();
});

// Get available templates for a project
router.get('/project/:projectId/templates', async (req, res) => {
  try {
    const templates = await PreScreenTemplate.find()
      .populate('questions')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: templates
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch templates' }
    });
  }
});

// Assign prescreen template to project
router.post('/project/:projectId/configure', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { enabled, templateId, templateName } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { message: 'Project not found' }
      });
    }

    // Verify template exists if enabling
    if (enabled && templateId) {
      const template = await PreScreenTemplate.findById(templateId);
      if (!template) {
        return res.status(404).json({
          success: false,
          error: { message: 'Template not found' }
        });
      }
    }

    // Update project prescreen config
    project.preScreenConfig = {
      enabled: enabled,
      templateId: enabled ? templateId : null,
      templateName: enabled ? templateName : null,
      redirectAfterSubmission: true
    };

    await project.save();

    res.json({
      success: true,
      data: project.preScreenConfig
    });
  } catch (error) {
    console.error('Error configuring prescreen:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to configure prescreen' }
    });
  }
});

// Serve prescreen form to user
router.get('/:projectId/:identifier', async (req, res) => {
    console.log('=== PRESCREEN DEBUG ===');
    console.log('Request params:', req.params);
    console.log('Request query:', req.query);
    
    try {
      const { projectId, identifier } = req.params;
      const isTest = req.query.test === 'true';
  
      const project = await Project.findById(projectId)
        .populate({
          path: 'preScreenConfig.templateId',
          populate: {
            path: 'questions'
          }
        });
  
      console.log('Project found:', !!project);
      
      if (!project) {
        console.log('❌ Project not found');
        return res.status(404).json({
          success: false,
          error: { message: 'Project not found' }
        });
      }
  
      console.log('Project preScreenConfig:', JSON.stringify(project.preScreenConfig, null, 2));
      console.log('Is prescreen enabled?', project.preScreenConfig?.enabled);
  
      if (!project.preScreenConfig?.enabled) {
        console.log('❌ Prescreen not enabled, redirecting to survey');
        let surveyUrl;
        if (project.isApiProject && project.tolunaConfig) {
          surveyUrl = `/api/toluna/survey/start?pid=${projectId}&zid=${identifier}${isTest ? '&test=true' : ''}`;
        } else {
          surveyUrl = `/survey?pid=${projectId}&zid=${identifier}${isTest ? '&test=true' : ''}`;
        }
        
        return res.json({
          success: true,
          redirect: true,
          redirectUrl: surveyUrl
        });
      }
  
      console.log('✅ Prescreen is enabled');
      const template = project.preScreenConfig.templateId;
      console.log('Template found:', !!template);
      
      if (!template) {
        return res.status(404).json({
          success: false,
          error: { message: 'PreScreen template not found' }
        });
      }
  
      console.log('Template details:', {
        id: template._id,
        name: template.name,
        questionCount: template.questions?.length || 0
      });
  
      // Check for existing responses
      const hashedIdentifier = crypto.createHash('sha256').update(identifier).digest('hex');
      const existingResponse = project.preScreenResponses?.find(
        response => response.hashedIdentifier === hashedIdentifier && response.proceeded === true
      );
  
      if (existingResponse) {
        console.log('User already completed prescreen, redirecting to survey');
        let surveyUrl;
        if (project.isApiProject && project.tolunaConfig) {
          surveyUrl = `/api/toluna/survey/start?pid=${projectId}&zid=${identifier}${isTest ? '&test=true' : ''}`;
        } else {
          surveyUrl = `/survey?pid=${projectId}&zid=${identifier}${isTest ? '&test=true' : ''}`;
        }
        
        return res.json({
          success: true,
          redirect: true,
          redirectUrl: surveyUrl
        });
      }
  
      // Send the prescreen data
      console.log('About to send response to frontend...');
  
      res.json({
        success: true,
        data: {
          project: {
            _id: project._id,
            projectName: project.projectName,
            projectCode: project.projectCode,
            isApiProject: project.isApiProject,
            tolunaConfig: project.tolunaConfig
          },
          template: {
            _id: template._id,
            name: template.name,
            description: template.description,
            questions: template.questions,
            pageSize: template.pageSize
          },
          identifier: identifier,
          isTest: isTest
        }
      });
  
      console.log('✅ Response sent successfully!');
  
    } catch (error) {
      console.error('Error serving prescreen:', error);
      res.status(500).json({
        success: false,
        error: { message: 'Failed to load prescreen: ' + error.message }
      });
    }
});
  
// Handle prescreen form submission
router.post('/:projectId/:identifier/submit', async (req, res) => {
    try {
      const { projectId, identifier } = req.params;
      const { responses, isTest } = req.body;
  
      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({
          success: false,
          error: { message: 'Project not found' }
        });
      }
  
      // Extract member data from responses (don't store in DB)
      const memberData = {};
      
      responses.forEach(response => {
        const questionText = response.questionText.toLowerCase();
        
        if (questionText.includes('date of birth') || questionText.includes('birth date') || questionText.includes('dob')) {
          memberData.dob = response.answer;
        }
        
        if (questionText.includes('postal code') || questionText.includes('zip code') || questionText.includes('postcode')) {
          memberData.postal = response.answer;
        }
        
        if (questionText.includes('gender')) {
          memberData.gender = response.answer;
        }
      });
  
      // Build survey URL with member data as query parameters
      let surveyUrl = isTest ? project.surveyLinks.testLink : project.surveyLinks.liveLink;
      
      if (surveyUrl) {
        const url = new URL(surveyUrl.replace('[identifier]', identifier), 'http://localhost:5001');
        if (memberData.dob) url.searchParams.set('dob', memberData.dob);
        if (memberData.postal) url.searchParams.set('postal', memberData.postal);
        if (memberData.gender) url.searchParams.set('gender', memberData.gender);
        
        surveyUrl = url.toString();
      }
  
      res.json({
        success: true,
        data: {
          message: 'PreScreen completed successfully',
          redirectUrl: surveyUrl
        }
      });
    } catch (error) {
      console.error('Error submitting prescreen:', error);
      res.status(500).json({
        success: false,
        error: { message: 'Failed to submit prescreen responses' }
      });
    }
});

// Get prescreen analytics for a project
router.get('/project/:projectId/analytics', async (req, res) => {
  try {
    const { projectId } = req.params;
    
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { message: 'Project not found' }
      });
    }

    const responses = project.preScreenResponses || [];
    const analytics = {
      totalResponses: responses.length,
      completedResponses: responses.filter(r => r.proceeded).length,
      testResponses: responses.filter(r => r.isTest).length,
      liveResponses: responses.filter(r => !r.isTest).length,
      averageCompletionTime: 0, // Can be calculated if you track start time
      responsesByDate: {} // Group responses by date
    };

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Error fetching prescreen analytics:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch analytics' }
    });
  }
});

module.exports = router;
```

prescreentemmplateRoutes

```jsx

const express = require('express');
const router = express.Router();
const PreScreenTemplate = require('../models/PreScreenTemplate');
const Question = require('../models/Question');

// GET all templates
router.get('/', async (req, res) => {
  try {
    const templates = await PreScreenTemplate.find()
      .populate('questions')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: templates
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: error.message }
    });
  }
});

// GET a specific template
router.get('/:id', async (req, res) => {
  try {
    const template = await PreScreenTemplate.findById(req.params.id)
      .populate('questions');
    if (!template) {
      return res.status(404).json({
        success: false,
        error: { message: 'Template not found' }
      });
    }
    res.json({
      success: true,
      data: template
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: error.message }
    });
  }
});

// POST a new template
router.post('/', async (req, res) => {
  try {
    // Check if template with same name already exists
    const existingTemplate = await PreScreenTemplate.findOne({
      name: req.body.name
    });
    
    if (existingTemplate) {
      return res.status(400).json({
        success: false,
        error: { message: 'Template with this name already exists' }
      });
    }
    
    const template = new PreScreenTemplate(req.body);
    const savedTemplate = await template.save();
    
    // Populate the questions before returning
    await savedTemplate.populate('questions');
    
    res.status(201).json({
      success: true,
      data: savedTemplate
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: { message: error.message }
    });
  }
});

// PUT/update a template
router.put('/:id', async (req, res) => {
  try {
    // Check if another template with the same name exists (excluding current template)
    if (req.body.name) {
      const existingTemplate = await PreScreenTemplate.findOne({
        name: req.body.name,
        _id: { $ne: req.params.id }
      });
      
      if (existingTemplate) {
        return res.status(400).json({
          success: false,
          error: { message: 'Template with this name already exists' }
        });
      }
    }
    
    const template = await PreScreenTemplate.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('questions');
    
    if (!template) {
      return res.status(404).json({
        success: false,
        error: { message: 'Template not found' }
      });
    }
    
    res.json({
      success: true,
      data: template
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: { message: error.message }
    });
  }
});

// DELETE a template
router.delete('/:id', async (req, res) => {
  try {
    const template = await PreScreenTemplate.findByIdAndDelete(req.params.id);
    if (!template) {
      return res.status(404).json({
        success: false,
        error: { message: 'Template not found' }
      });
    }
    res.json({
      success: true,
      data: { message: 'Template deleted successfully' }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: error.message }
    });
  }
});

// GET available questions for a template
router.get('/:id/available-questions', async (req, res) => {
  try {
    const template = await PreScreenTemplate.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({
        success: false,
        error: { message: 'Template not found' }
      });
    }
    
    // Find questions that are not already in the template
    const availableQuestions = await Question.find({
      _id: { $nin: template.questions }
    }).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: availableQuestions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: error.message }
    });
  }
});

module.exports = router;
```

projects Route

```jsx
const express = require('express');
const { Project, SurveyResponse } = require('../models/Project');
const Supplier = require('../models/Supplier'); 
const { 
  generateLinks, 
  generateSupplierCode, 
  generateOfferId,              
  generateSupplierUrlWithOffer  
} = require('../utils/helpers')
const router = express.Router();
const mongoose = require('mongoose');
const Session = require('./../models/SurveySession');
const ExcelJS = require('exceljs');
const Client = require('../models/Client');
const { ObjectId } = require('mongoose').Types;

router.get('/', async (req, res) => {
  try {
    const { status, type, search, page = 1, limit = 10, showOnlyMatch, isApiProject } = req.query;
    const filter = {};
 
    // Add API project filter if specified
    if (isApiProject !== undefined) {
      filter.isApiProject = isApiProject === 'true';
    } else {
      // Default behavior: exclude API projects from normal list
      filter.isApiProject = { $ne: true };
    }
    
    if (showOnlyMatch === 'true' && search) {
      
      const matchingProject = await Project.findOne({
        $and: [
          {
            $or: [
              { projectCode: search },
              { projectName: search }
            ]
          },
          // Add API project filter to showOnlyMatch
          isApiProject !== undefined ?
            { isApiProject: isApiProject === 'true' } :
            { isApiProject: { $ne: true } }
        ]
      }).populate('clientId', 'clientName clientCode country');
      
      if (!matchingProject) {
        return res.json({
          success: true,
          data: [],
          count: 0
        });
      }
     
      let responseData = [];
      let count = 1;
      
      if (matchingProject.parentProject) {
        
        const parentGroup = await Project.findById(matchingProject.parentProject)
          .populate('clientId', 'clientName clientCode country')
          .populate('childProjects');
        
        if (parentGroup) {
          responseData = [parentGroup];
        }
      } else if (matchingProject.projectType === 'group') {
        
        const groupWithChildren = await Project.findById(matchingProject._id)
          .populate('clientId', 'clientName clientCode country')
          .populate('childProjects');
        
        if (groupWithChildren) {
          responseData = [groupWithChildren];
        }
      } else {
        
        responseData = [matchingProject];
      }
      
      return res.json({
        success: true,
        count,
        data: responseData,
        pagination: {
          current: 1,
          pages: 1,
          total: count
        }
      });
    }
    
    if (search) {
      filter.$or = [
        { projectName: { $regex: search, $options: 'i' } },
        { projectCode: { $regex: search, $options: 'i' } },
        { client: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status && status !== 'all') {
      filter.status = status.toLowerCase();
    }
    if (type) filter.projectType = type;
    if (search) {
      filter.$or = [
        { projectName: { $regex: search, $options: 'i' } },
        { projectCode: { $regex: search, $options: 'i' } },
        { client: { $regex: search, $options: 'i' } }
      ];
    }
    filter.parentProject = { $exists: false };
    const projects = await Project.find(filter)
      .populate('clientId', 'clientName clientCode country')
      .populate('childProjects')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
 
    
    const projectsWithCombinedMetrics = projects.map(project => {
      if (project.projectType === 'group' && project.childProjects && project.childProjects.length > 0) {
        let combinedMetrics = {
          totalStarts: 0,
          completes: 0,
          terminates: 0,
          overQuota: 0,
          qualityTerm: 0,
          surveyClose: 0,
          dropOuts: 0,
          uniqueClicks: 0,
          todayClicks: 0,
          todayCompletes: 0,
          averageLOI: 0,
          totalLoiSum: 0,
          testStarts: 0,
          testCompletes: 0,
          testOverQuotas: 0,
          testQualityTerms: 0,
          testSurveyCloses: 0,
          testTerminates: 0,
          testDropOuts: 0,
          
        };
 
        let childCompletesCount = 0;
        let childTotalLoiSum = 0;
 
        for (const child of project.childProjects) {
          if (child.metrics) {
            combinedMetrics.totalStarts += child.metrics.totalStarts || 0;
            combinedMetrics.completes += child.metrics.completes || 0;
            combinedMetrics.terminates += child.metrics.terminates || 0;
            combinedMetrics.overQuota += child.metrics.overQuota || 0;
            combinedMetrics.qualityTerm += child.metrics.qualityTerm || 0;
            combinedMetrics.surveyClose += child.metrics.surveyClose || 0;
            combinedMetrics.dropOuts += child.metrics.dropOuts || 0;
            combinedMetrics.uniqueClicks += child.metrics.uniqueClicks || 0;
            combinedMetrics.todayClicks += child.metrics.todayClicks || 0;
            combinedMetrics.todayCompletes += child.metrics.todayCompletes || 0;
            combinedMetrics.testStarts += child.metrics.testStarts || 0;
            combinedMetrics.testCompletes += child.metrics.testCompletes || 0;
            combinedMetrics.testOverQuotas += child.metrics.testOverQuotas || 0;
            combinedMetrics.testQualityTerms += child.metrics.testQualityTerms || 0;
            combinedMetrics.testSurveyCloses += child.metrics.testSurveyCloses || 0;
            combinedMetrics.testTerminates += child.metrics.testTerminates || 0;
            combinedMetrics.testDropOuts += child.metrics.testDropOuts || 0;
 
            
            childTotalLoiSum += child.metrics.totalLoiSum || 0;
            childCompletesCount += child.metrics.completes || 0;
          }
        }
        
        
        combinedMetrics.averageLOI = childCompletesCount > 0 ? (childTotalLoiSum / childCompletesCount) : 0;
        combinedMetrics.totalLoiSum = childTotalLoiSum;
        
        
        project.metrics = {
            ...project.metrics,
            ...combinedMetrics
        };
      }
      return project;
    });
    
    const total = await Project.countDocuments(filter);
    
    res.json({
      success: true,
      count: total,
      data: projectsWithCombinedMetrics,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('clientId', 'clientName clientCode country')
      .populate('childProjects')
      .populate('parentProject')
      .lean(); 

    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    
    if (project.projectType === 'group' && project.childProjects && project.childProjects.length > 0) {
        let combinedMetrics = {
            totalStarts: 0,
            completes: 0,
            terminates: 0,
            overQuota: 0,
            qualityTerm: 0,
            surveyClose: 0,
            dropOuts: 0,
            uniqueClicks: 0,
            todayClicks: 0,
            todayCompletes: 0,
            averageLOI: 0,
            totalLoiSum: 0,
            testStarts: 0,
            testCompletes: 0,
            testOverQuotas: 0,
            testQualityTerms: 0,
            testSurveyCloses: 0,
            testTerminates: 0,
            testDropOuts: 0,
        };

        let childCompletesCount = 0;
        let childTotalLoiSum = 0;

        for (const child of project.childProjects) {
            if (child.metrics) {
                combinedMetrics.totalStarts += child.metrics.totalStarts || 0;
                combinedMetrics.completes += child.metrics.completes || 0;
                combinedMetrics.terminates += child.metrics.terminates || 0;
                combinedMetrics.overQuota += child.metrics.overQuota || 0;
                combinedMetrics.qualityTerm += child.metrics.qualityTerm || 0;
                combinedMetrics.surveyClose += child.metrics.surveyClose || 0;
                combinedMetrics.dropOuts += child.metrics.dropOuts || 0;
                combinedMetrics.uniqueClicks += child.metrics.uniqueClicks || 0;
                combinedMetrics.todayClicks += child.metrics.todayClicks || 0;
                combinedMetrics.todayCompletes += child.metrics.todayCompletes || 0;
                combinedMetrics.testStarts += child.metrics.testStarts || 0;
                combinedMetrics.testCompletes += child.metrics.testCompletes || 0;
                combinedMetrics.testOverQuotas += child.metrics.testOverQuotas || 0;
                combinedMetrics.testQualityTerms += child.metrics.testQualityTerms || 0;
                combinedMetrics.testSurveyCloses += child.metrics.testSurveyCloses || 0;
                combinedMetrics.testTerminates += child.metrics.testTerminates || 0;
                combinedMetrics.testDropOuts += child.metrics.testDropOuts || 0;

                childTotalLoiSum += child.metrics.totalLoiSum || 0;
                childCompletesCount += child.metrics.completes || 0;
            }
        }
        combinedMetrics.averageLOI = childCompletesCount > 0 ? (childTotalLoiSum / childCompletesCount) : 0;
        combinedMetrics.totalLoiSum = childTotalLoiSum;

        project.metrics = {
            ...project.metrics,
            ...combinedMetrics
        };
    }
    
    res.json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:id/survey', async (req, res) => {
  try {
    const { id: projectId } = req.params;
    const { token, test, uid: userId, sid: supplierId } = req.query;
    
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).send('Project not found');
    }
    
    
    let surveyUrl = test ? project.surveyLinks?.testLink : project.surveyLinks?.liveLink;
    
    if (!surveyUrl) {
      return res.status(404).send('Survey URL not configured for this project');
    }
    
    
    const redirectUrl = new URL(surveyUrl);
    if (userId) redirectUrl.searchParams.set('uid', userId);
    if (supplierId) redirectUrl.searchParams.set('sid', supplierId);
    redirectUrl.searchParams.set('pid', projectId);
    redirectUrl.searchParams.set('token', token);
    
    
    console.log(`Survey started: Project ${projectId}, User ${userId || 'Anonymous'}`);
    
    
    await Project.findByIdAndUpdate(projectId, {
      $inc: { 'metrics.totalStarts': 1 }
    });
    
    
    res.redirect(redirectUrl.toString());
    
  } catch (error) {
    console.error('Survey redirect error:', error);
    res.status(500).send('Survey redirect failed');
  }
});

router.post('/survey/complete/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { status, uid: userId, sid: supplierId } = req.body;
    
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }
    
    
    const updateField = `metrics.${status === 'quality_term' ? 'qualityTerm' : 
                        status === 'overquota' ? 'overQuota' : 
                        status === 'closed' ? 'surveyClose' : 
                        status}s`;
    
    await Project.findByIdAndUpdate(projectId, {
      $inc: { [updateField]: 1 }
    });
    
    
    let redirectUrl;
    const transactionCodes = {
      complete: '10',
      terminate: '20', 
      quality_term: '30',
      overquota: '40',
      closed: '70'
    };
    
    const transactionEnd = transactionCodes[status] || '20';
    
    // Build redirect URL with user ID replacement
    // redirectUrl = `http://localhost:5001/Campaign?transaction_end=${transactionEnd}&zid=${userId || 'anonymous'}&pid=${projectId}`;
    // Build redirect URL with pid before zid
    redirectUrl = `http://localhost:5001/Campaign?transaction_end=${transactionEnd}&pid=${projectId}&zid=${userId || 'anonymous'}`;
    if (supplierId) {
      redirectUrl += `&sid=${supplierId}`;
    }
    
    // console.log(`Survey completed: Project ${projectId}, Status: ${status}, User: ${userId || 'Anonymous'}`);
    
    res.json({ 
      success: true, 
      redirectUrl,
      message: 'Survey completion recorded'
    });
    
  } catch (error) {
    console.error('Survey completion error:', error);
    res.status(500).json({ success: false, error: 'Failed to record completion' });
  }
});

router.get('/:id/redirect/:status', async (req, res) => {
  try {
    const { id: projectId, status } = req.params;
    const { uid: userId, sid: supplierId } = req.query;
    
    const transactionCodes = {
      complete: '10',
      terminate: '20',
      quality_term: '30', 
      overquota: '40',
      closed: '70'
    };
    
    const transactionEnd = transactionCodes[status] || '20';
    const finalUserId = userId || `test_${Date.now()}`;
    
    // let redirectUrl = `http://localhost:5001/Campaign?transaction_end=${transactionEnd}&zid=${finalUserId}&pid=${projectId}`;
    let redirectUrl = `http://localhost:5001/Campaign?transaction_end=${transactionEnd}&pid=${projectId}&zid=${finalUserId}`;
    if (supplierId) {
      redirectUrl += `&sid=${supplierId}`;
    }
    
    res.redirect(redirectUrl);
    
  } catch (error) {
    console.error('Manual redirect error:', error);
    res.status(500).send('Redirect failed');
  }
});

// router.post('/', async (req, res) => {
//   try {
//     const projectData = { ...req.body };
//     projectData.projectType = 'single';
//     const { isApiProject, tolunaConfig, ...otherData } = projectData;
    
//     const project = await Project.create({
//       ...otherData,
//       isApiProject: isApiProject || false,
//       tolunaConfig: tolunaConfig || null
//     });
//     console.log('Project created with tolunaConfig:', project.tolunaConfig); // Debug log
    
//     const links = generateLinks(project._id);
//     Object.assign(project, links);
//     await project.save();
    
//     const completeProject = await Project.findById(project._id)
//       .populate('clientId', 'clientName clientCode country');
    
//     res.status(201).json({ success: true, data: completeProject });
//   } catch (error) {
//     console.error('Error creating single project:', error);
//     res.status(400).json({ success: false, error: error.message });
//   }
// });

router.post('/', async (req, res) => {
  try {
    const projectData = { ...req.body };
    projectData.projectType = 'single';
    
   
    // Extract Toluna-specific data
    const { tolunaConfig, ...otherData } = projectData;
    const isApiProject = projectData.isApiProject !== undefined ? projectData.isApiProject : false;
    
    console.log('Validation check - isApiProject type:', typeof projectData.isApiProject);
    console.log('Validation check - isApiProject value:', projectData.isApiProject);
    
    // Create the project with Toluna data
    const project = await Project.create({
      ...otherData,
      isApiProject: isApiProject || false,
      tolunaConfig: tolunaConfig || null
    });
    
  
    
    const links = generateLinks(project._id , isApiProject, tolunaConfig);
    Object.assign(project, links);
    
    console.log('=== BEFORE SAVE ===');
    console.log('Project before save - tolunaConfig:', project.tolunaConfig);
    
    await project.save();
    
  
    
    // Verify the data was actually saved to database
    const savedProject = await Project.findById(project._id);
   
    
    const completeProject = await Project.findById(project._id)
      .populate('clientId', 'clientName clientCode country');
    
    res.status(201).json({ success: true, data: completeProject });
  } catch (error) {
    console.error('Error creating single project:', error);
    if (error.name === 'ValidationError') {
      console.error('Validation errors:', error.errors);
    }
    res.status(400).json({ success: false, error: error.message });
  }
});
const updateGroupStatus = async (groupId) => {
  try {
    const group = await Project.findById(groupId).populate('childProjects');
    if (!group || group.projectType !== 'group') return;

    const children = group.childProjects;
    if (children.length === 0) return;

    
    const childStatuses = [...new Set(children.map(child => child.status))];
    
    
    if (childStatuses.length === 1) {
      const newStatus = childStatuses[0];
      if (group.status !== newStatus) {
        group.status = newStatus;
        await group.save();
      }
    }
  } catch (error) {
    console.error(`Error updating group status for group ${groupId}:`, error);
  }
};

router.post('/group', async (req, res) => {
  try {
    const { childProjectsData, ...groupProjectData } = req.body;
    const isUpdate = groupProjectData._id;

    if (isUpdate) {
      return handleGroupUpdate(res, groupProjectData, childProjectsData);
    }
    return handleGroupCreate(res, groupProjectData, childProjectsData);
  } catch (error) {
    console.error('Error processing group project:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

async function handleGroupCreate(res, groupProjectData, childProjectsData) {
  try {
    // const firstChild = childProjectsData?.[0] || {};
    
    const groupProject = await Project.create({
      ...groupProjectData,
      projectType: 'group',
      // country: groupProjectData.country || firstChild.country || 'US',
      // language: groupProjectData.language || firstChild.language || 'en',
      sampleSize: 0,
      clickQuota: 0,
      projectCPI: 0,
      loi: 0,
      ir: 0,
      startDate: new Date(),
      endDate: new Date(),
      suppliers: []
    });

    const baseUrl = process.env.BASE_URL || 'http://localhost:5001';
    groupProject.postbackLinks = {
      postbackURL: `${baseUrl}/api/callback/group-success?projectId=${groupProject._id}`,
      postbackActiveURL: `${baseUrl}/api/callback/group-active?projectId=${groupProject._id}`
    };

    const childProjectIds = [];
    
    for (const childData of childProjectsData) {
      const childProject = await Project.create({
        ...childData,
        projectType: 'single',
        parentProject: groupProject._id,
        client: groupProject.client,
        clientId: groupProject.clientId,
        filters: groupProject.filters || {},
        deviceFilter: groupProject.deviceFilter || {
          mobile: true,
          tablet: true,
          desktop: true
        }
      });
      
      const links = generateLinks(childProject._id);
      Object.assign(childProject, links);
      await childProject.save();
      childProjectIds.push(childProject._id);
    }

    const aggregates = calculateGroupAggregates(childProjectsData);
    Object.assign(groupProject, aggregates);
    
    
    const children = await Project.find({ _id: { $in: childProjectIds } });
    if (children.length > 0) {
      const uniqueStatuses = new Set(children.map(c => c.status));
      if (uniqueStatuses.size === 1) {
        groupProject.status = Array.from(uniqueStatuses)[0];
      }
    }
    
    groupProject.childProjects = childProjectIds;
    await groupProject.save();

    const completeProject = await Project.findById(groupProject._id)
      .populate('clientId', 'clientName clientCode country')
      .populate('childProjects');
    
    res.status(201).json({ success: true, data: completeProject });
  } catch (error) {
    console.error('Error creating group project:', error);
    res.status(400).json({ success: false, error: error.message });
  }
}

function calculateGroupAggregates(children) {
  const totalSampleSize = children.reduce((sum, child) => sum + (child.sampleSize || 0), 0);
  const totalClickQuota = children.reduce((sum, child) => sum + (child.clickQuota || 0), 0);
  
  const validCPI = children.filter(c => !isNaN(parseFloat(c.projectCPI)));
  const avgCPI = validCPI.length > 0 ? 
    validCPI.reduce((sum, child) => sum + parseFloat(child.projectCPI), 0) / validCPI.length : 0;
  
  const validLOI = children.filter(c => !isNaN(parseFloat(c.loi)));
  const avgLOI = validLOI.length > 0 ?
    validLOI.reduce((sum, child) => sum + parseFloat(child.loi), 0) / validLOI.length : 0;
  
  const validIR = children.filter(c => !isNaN(parseFloat(c.ir)));
  const avgIR = validIR.length > 0 ?
    validIR.reduce((sum, child) => sum + parseFloat(child.ir), 0) / validIR.length : 0;

  const startDates = children
    .map(child => new Date(child.startDate))
    .filter(date => !isNaN(date));
  
  const endDates = children
    .map(child => new Date(child.endDate))
    .filter(date => !isNaN(date));

  return {
    sampleSize: totalSampleSize,
    clickQuota: totalClickQuota,
    projectCPI: avgCPI,
    loi: avgLOI,
    ir: avgIR,
    startDate: startDates.length > 0 ? new Date(Math.min(...startDates)) : new Date(),
    endDate: endDates.length > 0 ? new Date(Math.max(...endDates)) : new Date()
  };
}

function calculateGroupAggregates(children) {
  const totalSampleSize = children.reduce((sum, child) => sum + (child.sampleSize || 0), 0);
  const totalClickQuota = children.reduce((sum, child) => sum + (child.clickQuota || 0), 0);
  
  const validCPI = children.filter(c => !isNaN(parseFloat(c.projectCPI)));
  const avgCPI = validCPI.length > 0 ? 
    validCPI.reduce((sum, child) => sum + parseFloat(child.projectCPI), 0) / validCPI.length : 0;
  
  const validLOI = children.filter(c => !isNaN(parseFloat(c.loi)));
  const avgLOI = validLOI.length > 0 ?
    validLOI.reduce((sum, child) => sum + parseFloat(child.loi), 0) / validLOI.length : 0;
  
  const validIR = children.filter(c => !isNaN(parseFloat(c.ir)));
  const avgIR = validIR.length > 0 ?
    validIR.reduce((sum, child) => sum + parseFloat(child.ir), 0) / validIR.length : 0;

  const startDates = children
    .map(child => new Date(child.startDate))
    .filter(date => !isNaN(date));
  
  const endDates = children
    .map(child => new Date(child.endDate))
    .filter(date => !isNaN(date));

  return {
    sampleSize: totalSampleSize,
    clickQuota: totalClickQuota,
    projectCPI: avgCPI,
    loi: avgLOI,
    ir: avgIR,
    startDate: startDates.length > 0 ? new Date(Math.min(...startDates)) : new Date(),
    endDate: endDates.length > 0 ? new Date(Math.max(...endDates)) : new Date()
  };
}

async function handleGroupUpdate(res, groupProjectData, childProjectsData) {
  try {
    const { _id, ...updateData } = groupProjectData;

     // Explicitly remove country/language if present
    delete updateData.country;
    delete updateData.language;
    const project = await Project.findById(_id);
    
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    Object.assign(project, updateData);
    
    const existingChildIds = project.childProjects.map(id => id.toString());
    const updatedChildIds = [];
    
    for (const childData of childProjectsData) {
      if (childData._id && existingChildIds.includes(childData._id)) {
        
        if (childData.status === undefined) {
          const existingChild = await Project.findById(childData._id);
          if (existingChild) {
            childData.status = existingChild.status;
          }
        }
        
        await Project.findByIdAndUpdate(
          childData._id, 
          childData,
          { new: true, runValidators: true }
        );
        updatedChildIds.push(childData._id);
      } else {
        const newChild = await Project.create({
          ...childData,
          projectType: 'single',
          parentProject: _id,
          client: project.client,
          clientId: project.clientId,
          filters: project.filters || {},
          deviceFilter: project.deviceFilter || {
            mobile: true,
            tablet: true,
            desktop: true
          }
        });
        
        const links = generateLinks(newChild._id);
        Object.assign(newChild, links);
        await newChild.save();
        updatedChildIds.push(newChild._id);
      }
    }
    
    const childrenToRemove = existingChildIds.filter(id => !updatedChildIds.includes(id));
    if (childrenToRemove.length > 0) {
      await Project.deleteMany({ _id: { $in: childrenToRemove } });
      await SurveyResponse.deleteMany({ projectId: { $in: childrenToRemove } });
    }
    
    project.childProjects = updatedChildIds;
    
    const children = await Project.find({ _id: { $in: updatedChildIds } });
    const aggregates = calculateGroupAggregates(children);
    Object.assign(project, aggregates);
    
    
    if (children.length > 0) {
      const uniqueStatuses = new Set(children.map(c => c.status));
      if (uniqueStatuses.size === 1) {
        project.status = Array.from(uniqueStatuses)[0];
      }
    }
    
    await project.save();
    
    const completeProject = await Project.findById(_id)
      .populate('clientId', 'clientName clientCode country')
      .populate('childProjects');
    
    res.status(200).json({ success: true, data: completeProject });
  } catch (error) {
    console.error('Error updating group project:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

// NEW: Metrics calculation helper
async function calculateGroupMetrics(project) {
  const children = await Project.find({ _id: { $in: project.childProjects } });
  
  let combinedMetrics = {
    totalStarts: 0,
    completes: 0,
    terminates: 0,
    overQuota: 0,
    qualityTerm: 0,
    surveyClose: 0,
    dropOuts: 0,
    uniqueClicks: 0,
    todayClicks: 0,
    todayCompletes: 0,
    averageLOI: 0,
    totalLoiSum: 0,
    testStarts: 0,
    testCompletes: 0,
    testOverQuotas: 0,
    testQualityTerms: 0,
    testSurveyCloses: 0,
    testTerminates: 0,
    testDropOuts: 0,
  };

  let childCompletesCount = 0;
  let childTotalLoiSum = 0;

  for (const child of children) {
    if (child.metrics) {
      Object.keys(combinedMetrics).forEach(key => {
        if (key !== 'averageLOI' && key !== 'totalLoiSum') {
          combinedMetrics[key] += child.metrics[key] || 0;
        }
      });

      childTotalLoiSum += child.metrics.totalLoiSum || 0;
      childCompletesCount += child.metrics.completes || 0;
    }
  }
  
  combinedMetrics.averageLOI = childCompletesCount > 0 ? 
    (childTotalLoiSum / childCompletesCount) : 0;
  combinedMetrics.totalLoiSum = childTotalLoiSum;

  return combinedMetrics;
}

router.put('/:id', async (req, res) => {
  try {
    const { isApiProject, tolunaConfig, ...otherData } = req.body;
    
    const project = await Project.findByIdAndUpdate(
      req.params.id, 
      { 
        ...otherData, 
        isApiProject: isApiProject !== undefined ? isApiProject : false,
        tolunaConfig: tolunaConfig !== undefined ? tolunaConfig : null,
        updatedAt: new Date() 
      }, 
      { new: true, runValidators: true }
    );
    
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }
    
    
    if (project.parentProject) {
      await updateGroupStatus(project.parentProject);
    }
    
    res.json({ success: true, data: project });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }
    
    
    const parentProjectId = project.parentProject;
    
    if (project.projectType === 'group' && project.childProjects.length > 0) {
      await Project.deleteMany({ _id: { $in: project.childProjects } });
      await SurveyResponse.deleteMany({ projectId: { $in: project.childProjects } });
    }
    
    await SurveyResponse.deleteMany({ projectId: project._id });
    await Project.findByIdAndDelete(req.params.id);
    
    
    if (parentProjectId) {
      await updateGroupStatus(parentProjectId);
    }
    
    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/:id/regenerate-links', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }
    
    if (project.projectType === 'single') {
      const links = generateLinks(project._id);
      Object.assign(project, links);
      await project.save();
    } else if (project.projectType === 'group') {
      
      for (const childId of project.childProjects) {
        const childProject = await Project.findById(childId);
        if (childProject) {
          const links = generateLinks(childProject._id);
          Object.assign(childProject, links);
          await childProject.save();
        }
      }
    }
    
    res.json({ success: true, data: project, message: 'Links regenerated successfully' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.get('/:id/suppliers', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }
    res.json({ success: true, data: project.suppliers || [] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/supplier-redirect/:projectId/:supplierCode', async (req, res) => {
  try {
    const { projectId, supplierCode } = req.params;
    const project = await Project.findById(projectId);
    
    if (!project) {
      return res.status(404).send('Project not found');
    }
    
    
    const supplier = project.suppliers.find(s => s.supplierCode === supplierCode);
    if (!supplier) {
      return res.status(404).send('Supplier not found');
    }
    
    
    if (!supplier.allowTraffic) {
      return res.status(403).send('Supplier access denied');
    }
    
    
    const surveyUrl = project.surveyLinks?.liveLink;
    if (!surveyUrl) {
      return res.status(404).send('Survey URL not configured');
    }
    
    
    const redirectUrl = new URL(surveyUrl);
    redirectUrl.searchParams.set('supplier', supplierCode);
    redirectUrl.searchParams.set('pid', projectId);
    redirectUrl.searchParams.set('source', 'panel');
    
    
    if (project.securitySettings?.enableFraudDetection) {
      
      // console.log(`Supplier ${supplierCode} accessing project ${projectId} from IP: ${req.ip}`);
    }
    
    
    res.redirect(redirectUrl.toString());
    
  } catch (error) {
    console.error('Supplier redirect error:', error);
    res.status(500).send('Server error');
  }
});

router.post('/:id/suppliers', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    const {
      supplierId: masterSupplierId,
      quota,
      clickQuota,
      cpi,
      supplierProjectId,
      supplierUrl,
      testLink,
      allowTraffic,
      security,
      reAttempt,
      api,
      status, 
      redirectType, 
      dynamicRedirects, 
    } = req.body;

    if (!masterSupplierId) {
      return res.status(400).json({ success: false, error: 'masterSupplierId is required to map a supplier.' });
    }

    const masterSupplier = await Supplier.findById(masterSupplierId);
    if (!masterSupplier) {
      return res.status(404).json({ success: false, error: 'Master Supplier not found for the provided ID.' });
    }

    const alreadyMapped = project.suppliers.some(s => s._id && s._id.equals(masterSupplier._id));
    if (alreadyMapped) {
      return res.status(409).json({ success: false, error: 'This supplier is already mapped to this project.' });
    }

    let offerId;
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      
      offerId = generateOfferId(); 
      const existingOffer = await Project.findOne({
        'suppliers.offerId': offerId
      });
      if (!existingOffer) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      return res.status(500).json({
        success: false,
        error: 'Failed to generate unique offer ID after multiple attempts.'
      });
    }

    
    let finalCompleteUrl = '';
    let finalTerminateUrl = '';
    let finalOverQuotaUrl = '';
    let finalQualityTermUrl = '';
    let finalSurveyCloseUrl = '';

    if (redirectType === 'dynamic' && dynamicRedirects) {
      finalCompleteUrl = dynamicRedirects.completeUrl || '';
      finalTerminateUrl = dynamicRedirects.terminateUrl || '';
      finalOverQuotaUrl = dynamicRedirects.overQuotaUrl || '';
      finalQualityTermUrl = dynamicRedirects.qualityTermUrl || '';
      finalSurveyCloseUrl = dynamicRedirects.surveyCloseUrl || '';
    } else {
      
      finalCompleteUrl = masterSupplier.completeUrl || '';
      finalTerminateUrl = masterSupplier.terminateUrl || '';
      finalOverQuotaUrl = masterSupplier.overQuotaUrl || '';
      finalQualityTermUrl = masterSupplier.qualityTermUrl || '';
      finalSurveyCloseUrl = masterSupplier.surveyCloseUrl || '';
    }

    const supplierData = {
      _id: masterSupplier._id,
      supplierCode: masterSupplier.supplierCode,
      supplierName: masterSupplier.supplierName,
      quota: quota || 0,
      clickQuota: clickQuota || 0,
      cpi: cpi || masterSupplier.b2cCpi || masterSupplier.b2bCpi || masterSupplier.healthcareCpi || 0,
      supplierProjectId: supplierProjectId || '',
      supplierUrl: supplierUrl || generateSupplierUrlWithOffer(offerId), 
      offerId: offerId,
      testLink: testLink !== undefined ? testLink : masterSupplier.testLink,
      allowTraffic: allowTraffic !== undefined ? allowTraffic : masterSupplier.isActive,
      security: security !== undefined ? security : masterSupplier.security,
      reAttempt: reAttempt !== undefined ? reAttempt : masterSupplier.reAttempt,
      api: masterSupplier.isApi, 
      apiUrl: masterSupplier.apiUrl,
      apiKey: masterSupplier.apiKey,
      secretKey: masterSupplier.secretKey,
      apiBody: masterSupplier.apiBody,
      status: status || 'active', 
      redirectType: redirectType || 'static', 
      dynamicRedirects: dynamicRedirects || null, 

      
      completeUrl: finalCompleteUrl,
      terminateUrl: finalTerminateUrl,
      overQuotaUrl: finalOverQuotaUrl,
      qualityTermUrl: finalQualityTermUrl,
      surveyCloseUrl: finalSurveyCloseUrl,

      metrics: {
        totalStarts: 0,
        completes: 0,
        terminates: 0,
        overQuota: 0,
        qualityTerm: 0,
        dropOut: 0,
        reconciled: 0
      }
    };

    project.suppliers.push(supplierData);
    await project.save();

    // console.log(`✅ Supplier "${masterSupplier.supplierName}" (${masterSupplier.supplierCode}) mapped to project "${project.projectName}" with offerId: ${offerId}`);
    // console.log(`📎 Generated Supplier URL for mapping: ${supplierData.supplierUrl}`);

    res.status(201).json({
      success: true,
      data: supplierData,
      message: `Supplier mapped successfully with offer ID: ${offerId}`
    });
  } catch (error) {
    console.error('❌ Error adding supplier to project:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

router.put('/:id/suppliers/:supplierId', async (req, res) => {
  try {
    const { id: projectId, supplierId: mappedSupplierId } = req.params;
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    const mappedSupplier = project.suppliers.id(mappedSupplierId);
    if (!mappedSupplier) {
      return res.status(404).json({ success: false, error: 'Mapped Supplier not found in project.' });
    }

    
    const {
      quota,
      clickQuota,
      cpi,
      supplierProjectId,
      supplierUrl,
      testLink,
      allowTraffic,
      security,
      reAttempt,
      api,
      status,
      redirectType, 
      dynamicRedirects, 
      
      completeUrl,
      terminateUrl,
      overQuotaUrl,
      qualityTermUrl,
      surveyCloseUrl,
    } = req.body;

    
    const masterSupplier = await Supplier.findById(mappedSupplier._id); 
    if (!masterSupplier) {
        console.warn(`⚠️ Master Supplier not found for mapped supplier ID: ${mappedSupplier._id}. Cannot retrieve default static URLs.`);
    }

    
    if (quota !== undefined) mappedSupplier.quota = quota;
    if (clickQuota !== undefined) mappedSupplier.clickQuota = clickQuota;
    if (cpi !== undefined) mappedSupplier.cpi = cpi;
    if (supplierProjectId !== undefined) mappedSupplier.supplierProjectId = supplierProjectId;
    if (supplierUrl !== undefined) mappedSupplier.supplierUrl = supplierUrl;
    if (testLink !== undefined) mappedSupplier.testLink = testLink;
    if (allowTraffic !== undefined) mappedSupplier.allowTraffic = allowTraffic;
    if (security !== undefined) mappedSupplier.security = security;
    if (reAttempt !== undefined) mappedSupplier.reAttempt = reAttempt;
    if (api !== undefined) mappedSupplier.api = api;
    if (status !== undefined) mappedSupplier.status = status;
    
    
    if (redirectType !== undefined) {
      mappedSupplier.redirectType = redirectType;
    }

    
    if (mappedSupplier.redirectType === 'dynamic') {
      
      mappedSupplier.dynamicRedirects = mappedSupplier.dynamicRedirects || {}; 

      
      mappedSupplier.dynamicRedirects.completeUrl = dynamicRedirects?.completeUrl || '';
      mappedSupplier.dynamicRedirects.terminateUrl = dynamicRedirects?.terminateUrl || '';
      mappedSupplier.dynamicRedirects.overQuotaUrl = dynamicRedirects?.overQuotaUrl || '';
      mappedSupplier.dynamicRedirects.qualityTermUrl = dynamicRedirects?.qualityTermUrl || '';
      mappedSupplier.dynamicRedirects.surveyCloseUrl = dynamicRedirects?.surveyCloseUrl || '';
      
      
      mappedSupplier.markModified('dynamicRedirects');

      
      mappedSupplier.completeUrl = null;
      mappedSupplier.terminateUrl = null;
      mappedSupplier.overQuotaUrl = null;
      mappedSupplier.qualityTermUrl = null;
      mappedSupplier.surveyCloseUrl = null;
    } else { 
      
      mappedSupplier.dynamicRedirects = null;
      
      mappedSupplier.markModified('dynamicRedirects'); 

      
      mappedSupplier.completeUrl = completeUrl !== undefined ? completeUrl : (masterSupplier ? masterSupplier.completeUrl : '');
      mappedSupplier.terminateUrl = terminateUrl !== undefined ? terminateUrl : (masterSupplier ? masterSupplier.terminateUrl : '');
      mappedSupplier.overQuotaUrl = overQuotaUrl !== undefined ? overQuotaUrl : (masterSupplier ? masterSupplier.overQuotaUrl : '');
      mappedSupplier.qualityTermUrl = qualityTermUrl !== undefined ? qualityTermUrl : (masterSupplier ? masterSupplier.qualityTermUrl : '');
      mappedSupplier.surveyCloseUrl = surveyCloseUrl !== undefined ? surveyCloseUrl : (masterSupplier ? masterSupplier.surveyCloseUrl : '');
    }
    

    await project.save();

    // console.log(`✅ Supplier "${mappedSupplier.supplierName}" (${mappedSupplier.supplierCode}) updated in project "${project.projectName}".`);

    res.json({ success: true, data: mappedSupplier });
  } catch (error) {
    console.error('❌ Error updating supplier in project:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

router.delete('/:id/suppliers/:supplierId', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }
    
    project.suppliers.id(req.params.supplierId).remove();
    await project.save();
    
    res.json({ success: true, message: 'Supplier removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:id/report', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('clientId', 'clientName clientCode')
      .populate('childProjects');
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    let reportData = {
      project: {
        name: project.projectName,
        type: project.projectType,
        client: project.clientId?.clientName || project.client,
        sampleSize: project.sampleSize,
        loi: project.loi || project.LOI,
        ir: project.ir || project.IR,
        projectCPI: project.projectCPI,
        currency: project.currency,
        status: project.status,
        startDate: project.startDate,
        endDate: project.endDate,
        projectLinks: {
          live: project.projectLinks?.live || project.surveyLinks?.liveLink,
          test: project.projectLinks?.test || project.surveyLinks?.testLink
        }
      },
      metrics: {},
      links: {
        projectLinks: project.projectLinks,
        surveyLinks: project.surveyLinks,
        redirectLinks: project.redirectLinks,
        postbackLinks: project.postbackLinks
      }
    };
    
    if (project.projectType === 'group') {
      
      const childProjects = project.childProjects;
      let totalStarts = 0, totalCompletes = 0, totalTerminates = 0;
      let totalOverQuota = 0, totalQualityTerm = 0, totalSurveyClose = 0;
      
      for (const child of childProjects) {
        totalStarts += child.metrics?.totalStarts || 0;
        totalCompletes += child.metrics?.completes || 0;
        totalTerminates += child.metrics?.terminates || 0;
        totalOverQuota += child.metrics?.overQuota || 0;
        totalQualityTerm += child.metrics?.qualityTerm || 0;
        totalSurveyClose += child.metrics?.surveyClose || 0;
      }
      
      reportData.metrics = {
        totalStarts,
        completes: totalCompletes,
        terminates: totalTerminates,
        overQuota: totalOverQuota,
        qualityTerm: totalQualityTerm,
        surveyClose: totalSurveyClose,
        completionRate: totalStarts > 0 ? (totalCompletes / totalStarts * 100).toFixed(2) : 0,
        remainingSample: project.sampleSize - totalCompletes
      };
      
      reportData.childProjects = childProjects.map(child => ({
        name: child.projectName,
        sampleSize: child.sampleSize,
        completes: child.metrics?.completes || 0,
        status: child.status,
        links: {
          live: child.projectLinks?.live,
          test: child.projectLinks?.test
        }
      }));
    } else {
      
      const responses = await SurveyResponse.find({ projectId: project._id });
      const metrics = project.metrics;
      const completionRate = metrics.totalStarts > 0 ? 
        (metrics.completes / metrics.totalStarts * 100).toFixed(2) : 0;
      
      reportData.metrics = {
        ...metrics,
        completionRate,
        remainingSample: project.sampleSize - metrics.completes
      };
      reportData.responses = responses.length;
    }
    
    res.json(reportData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/test-supplier-flow/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    
    const project = await Project.findById(projectId);
    if (!project) {
      return res.json({ error: 'Project not found' });
    }
    
    const testResults = project.suppliers.map(supplier => ({
      supplierName: supplier.supplierName,
      supplierCode: supplier.supplierCode,
      offerId: supplier.offerId,
      supplierUrl: supplier.supplierUrl,
      testUrl: supplier.supplierUrl?.replace('[identifier]', 'test_user_123'),
      validationUrl: `http://localhost:5001/Survey/validate/${supplier.offerId}`,
      allowTraffic: supplier.allowTraffic
    }));
    
    res.json({
      success: true,
      project: {
        name: project.projectName,
        code: project.projectCode,
        surveyConfigured: {
          live: !!project.surveyLinks?.liveLink,
          test: !!project.surveyLinks?.testLink
        }
      },
      suppliers: testResults,
      instructions: [
        '1. Click any testUrl to simulate supplier traffic',
        '2. Check dashboard for updated metrics',
        '3. User should be redirected to external survey if configured',
        '4. Use validationUrl to check if offerId is valid'
      ]
    });
    
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:projectId/sessions/recent', async (req, res) => {
  try {
    const { projectId } = req.params;
    const limit = parseInt(req.query.limit) || 5; 

    
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      // console.log(`DEBUG: Invalid Project ID received: ${projectId}`);
      return res.status(400).json({ success: false, message: 'Invalid Project ID format.' });
    }

   
    // console.log(`DEBUG: Fetching recent sessions for projectId: ${projectId}, limit: ${limit}`);

    
    const recentSessions = await Session.find({
      survey_id: new mongoose.Types.ObjectId(projectId) 
    })
    .sort({ createdAt: -1 }) 
    .limit(limit);

    
    // console.log(`DEBUG: Found ${recentSessions.length} recent sessions for project ${projectId}`);

    res.json({ success: true, data: recentSessions });
  } catch (error) {
    
    console.error("Error fetching recent sessions in backend:", error);
    
    res.status(500).json({ success: false, message: 'Server error occurred while fetching sessions', error: error.message, stack: error.stack });
  }
});

router.get('/:id/export-report', async (req, res) => {
  try {
    
    const project = await Project.findById(req.params.id)
      .populate('childProjects')
      .lean();

    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    
    let clientName = 'N/A';
    if (project.client) {
      const client = await Client.findById(project.client);
      clientName = client ? client.clientName : 'N/A';
    }

    
    const sessions = await Session.find({ survey_id: project._id }).sort({ createdAt: -1 }).lean();

    
    const workbook = new ExcelJS.Workbook();
    
    
    const projectSheet = workbook.addWorksheet('Project Report');
    
    
    const reportHeader = projectSheet.addRow(['Project Report']);
    reportHeader.font = { bold: true, size: 16, color: { argb: 'FF3B82F6' } }; 
    reportHeader.alignment = { horizontal: 'center' };
    projectSheet.mergeCells('A1:B1');
    
    
    projectSheet.addRow(['Project Name', project.projectName]);
    const projectNameCell = projectSheet.getCell('B2');
    projectNameCell.font = { color: { argb: 'FF10B981' } }; 
    
    projectSheet.addRow(['Project Code', project.projectCode]);
    
    
    projectSheet.addRow(['Client', clientName || 'N/A']);
    
    
    projectSheet.addRow(['Project Manager', project.projectManager || 'N/A']);
    
    projectSheet.addRow(['Status', project.status]);
    projectSheet.addRow(['Start Date', project.startDate.toISOString().split('T')[0]]);
    projectSheet.addRow(['End Date', project.endDate.toISOString().split('T')[0]]);
    projectSheet.addRow(['Project CPI', `$${project.projectCPI}`]);
    projectSheet.addRow([]); 
    
    
    const metricsHeader = projectSheet.addRow(['Metrics', 'Value']);
    metricsHeader.font = { bold: true };
    metricsHeader.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFF3F4F6' } 
    };
    
    
    projectSheet.addRow(['Total Starts', project.metrics?.totalStarts || 0]);
    projectSheet.addRow(['Completes', project.metrics?.completes || 0]);
    projectSheet.addRow(['Terminates', project.metrics?.terminates || 0]);
    projectSheet.addRow(['Over Quota', project.metrics?.overQuota || 0]);
    projectSheet.addRow(['Quality Terms', project.metrics?.qualityTerm || 0]);
    projectSheet.addRow(['Drop Outs', project.metrics?.dropOuts || 0]);
    projectSheet.addRow(['Field IR (%)', project.metrics?.totalStarts > 0 ? 
      (((project.metrics.completes || 0) + (project.metrics.overQuota || 0)) / project.metrics.totalStarts * 100).toFixed(2) : 
      '0.00']);
    projectSheet.addRow(['Average LOI', project.metrics?.averageLOI?.toFixed(2) || project.loi || '0.00']);
    projectSheet.addRow(['Remaining Sample', Math.max(0, (project.sampleSize || 0) - (project.metrics?.completes || 0))]);
    projectSheet.addRow(['Unique Clicks', project.metrics?.uniqueClicks || 0]);
    
    
    projectSheet.columns = [
      { width: 25 },
      { width: 20 }
    ];
    
    
    const sessionSheet = workbook.addWorksheet('Sessions');
    
    
    const sessionHeaders = [
      'S.No.', 
      'Identifier', 
      'Hashed Identifier', 
      'Offer ID', 
      'Supplier Name', 
      'Status', 
      'Reason', 
      'User IP', 
      'User Agent', 
      'Device', 
      'Project CPI', 
      'Supplier CPI', 
      'Start Date/Time', 
      'End Date/Time', 
      'Is Test'
    ];
    
    const headerRow = sessionSheet.addRow(sessionHeaders);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }; 
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF3B82F6' } 
    };
    
    
    const supplierCpiMap = {};
    project.suppliers?.forEach(supplier => {
      if (supplier.offerId) {
        supplierCpiMap[supplier.offerId] = supplier.cpi;
      }
    });

    
    sessions.forEach((session, index) => {
      
      const projectCpi = project.projectCPI;
      const supplierCpi = session.isTest ? 0 : 
        (supplierCpiMap[session.offerId] || project.supplierCPI || project.projectCPI);
      
      sessionSheet.addRow([
        index + 1,
        session.rawIdentifier || '',
        session.identifier || '',
        session.offerId || 'N/A',
        session.supplierName || 'N/A',
        session.status ? session.status.charAt(0).toUpperCase() + session.status.slice(1) : 'N/A',
        session.reason || 'N/A',
        session.user_ip || '',
        session.user_agent || '',
        session.deviceType || '',
        projectCpi,
        supplierCpi,
        session.created_at ? new Date(session.created_at).toLocaleString() : 'N/A',
        session.completed_at ? new Date(session.completed_at).toLocaleString() : 'N/A',
        session.isTest ? 'Yes' : 'No'
      ]);
    });
    
    sessionSheet.columns = [
      { width: 8 },   // S.No.
      { width: 35 },  // Identifier
      { width: 80 },  // Hashed Identifier
      { width: 20 },  // Offer ID
      { width: 25 },  // Supplier Name
      { width: 12 },  // Status
      { width: 25 },  // Reason
      { width: 15 },  // User IP
      { width: 40 },  // User Agent
      { width: 15 },  // Device
      { width: 12 },  // Project CPI
      { width: 12 },  // Supplier CPI
      { width: 20 },  // Start Date/Time
      { width: 20 },  // End Date/Time
      { width: 10 }   // Is Test
    ];
    
    
    sessionSheet.views = [{
      state: 'frozen',
      ySplit: 1
    }];
    
    
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${project.projectCode}_Report_${new Date().toISOString().split('T')[0]}.xlsx"`
    );
    
   
    await workbook.xlsx.write(res);
    res.end();
    
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ success: false, error: 'Export failed: ' + error.message });
  }
});
// Add this single route - doesn't affect existing routes
// Add this route to handle survey starts
router.get('/projects/survey/start', async (req, res) => {
  try {
    const { pid, qid, test } = req.query;
    
    if (!pid || !qid) {
      return res.status(400).json({ error: 'Project ID and Quota ID required' });
    }

    // Get project data
    const Project = require('../models/Project');
    const project = await Project.findById(pid);
    
    if (!project || !project.tolunaConfig) {
      return res.status(404).json({ error: 'Project not found or missing Toluna config' });
    }

   
    const memberCode = `MEMBER_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const panelGuid = project.tolunaConfig.panelGuid;
    const quotaId = project.tolunaConfig.quotaId;

    const axios = require('axios');
    
    // Step 1: Register member
    await axios.post('https://training.ups.toluna.com/IntegratedPanelService/api/Respondent', {
      PartnerGUID: panelGuid,
      MemberCode: memberCode,
      BirthDate: "6/21/1992",
      PostalCode: "10001",
      IsActive: true,
      IsTest: true
    }, {
      headers: {
        'Accept': 'application/json;version=2.0',
        'Content-Type': 'application/json'
      }
    });

    // Step 2: Add demographics
    await axios.put('https://training.ups.toluna.com/IntegratedPanelService/api/Respondent', {
      PartnerGUID: panelGuid,
      MemberCode: memberCode,
      AnsweredQuestions: [
        { QuestionID: 1001007, AnswerID: 2000247 },
        { QuestionID: 1001538, AnswerID: 2006352 }
      ]
    }, {
      headers: {
        'Accept': 'application/json;version=2.0',
        'Content-Type': 'application/json;version=2.0'
      }
    });

    // Step 3: Generate invite
    const inviteResponse = await axios.get(
      `https://training.ups.toluna.com/IPExternalSamplingService/ExternalSample/${panelGuid}/${memberCode}/Invite/${quotaId}`,
      {
        headers: {
          'API_AUTH_KEY': process.env.TOLUNA_API_KEY,
          'Accept': 'application/json;version=2.0'
        }
      }
    );

    // Redirect to actual survey
    res.redirect(inviteResponse.data.URL);

  } catch (error) {
    console.error('Survey start error:', error);
    res.status(500).json({ error: 'Failed to start survey' });
  }
});
// routes/project.js - Add this endpoint
router.post('/:projectId/assign-template', async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    project.preScreenConfig = {
      enabled: req.body.enabled,
      templateId: req.body.templateId,
      templateName: req.body.templateName,
      redirectAfterSubmission: req.body.redirectAfterSubmission !== false
    };

    await project.save();
    res.json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/:projectId/prescreen-responses/:identifier', async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project || !project.preScreenConfig?.enabled) {
      return res.status(404).json({ success: false, error: 'Pre-screen not enabled' });
    }

    // Save responses to database
    const prescreenResponse = new PreScreenResponse({
      projectId: req.params.projectId,
      identifier: req.params.identifier,
      templateId: project.preScreenConfig.templateId,
      responses: req.body.responses,
      isTest: req.body.isTest || false,
      userAgent: req.body.userAgent,
      ipAddress: req.ip // Get IP from request
    });

    await prescreenResponse.save();
    res.json({ success: true, data: prescreenResponse });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
// In your project routes file
router.patch('/:id/prescreen-config', async (req, res) => {
  try {
    const { id } = req.params;
    const { preScreenConfig } = req.body;
    
    const project = await Project.findByIdAndUpdate(
      id,
      { $set: { preScreenConfig } },
      { new: true }
    );
    
    res.json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
module.exports = router;

```

questions route

```jsx
const express = require('express');
const router = express.Router();
const Question = require('../models/Question');

// GET all questions
router.get('/', async (req, res) => {
  try {
    const questions = await Question.find().sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET a specific question
router.get('/:id', async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST a new question
router.post('/', async (req, res) => {
  try {
    const question = new Question(req.body);
    const savedQuestion = await question.save();
    res.status(201).json(savedQuestion);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT/update a question
router.put('/:id', async (req, res) => {
  try {
    const question = await Question.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.json(question);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE a question
router.delete('/:id', async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
```

toluna.js route

```jsx
const express = require('express');
const router = express.Router();
const axios = require('axios');
const { Project } = require('../models/Project');

// Get panel GUID based on country
const getPanelGuid = (country) => {
  const panelGuids = {
    'United States': process.env.TOLUNA_US_PANEL_GUID,
    'United Kingdom': process.env.TOLUNA_UK_PANEL_GUID
  };
  return panelGuids[country];
};

// Generate member code from zid parameter or create random one
const getMemberCode = (zid) => {
  if (zid && zid !== '[identifier]') {
    return zid; // Use the provided zid
  }
  // Generate random member code if not provided
  return `ZEPHYR_${Date.now()}_${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
};

// Register member with Toluna using extracted member data
const registerTolunaMember = async (memberCode, panelGuid, country, memberData = {}) => {
  try {
    const url = 'https://training.ups.toluna.com/IntegratedPanelService/api/Respondent';
    
    // Country-specific defaults
    const countryData = {
      'United States': {
        birthDate: "1992-06-21", 
        postalCode: "10001"
      },
      'United Kingdom': {
        birthDate: "1992-06-21", 
        postalCode: "SW1A 1AA"  
      }
    };
    
    // Use extracted member data or defaults
    const finalMemberData = {
      PartnerGUID: panelGuid,
      MemberCode: memberCode,
      BirthDate: memberData.dob || countryData[country]?.birthDate || "1992-06-21",
      PostalCode: memberData.postal || countryData[country]?.postalCode || "10001",
      IsActive: true,
      IsTest: true
    };

    console.log(`Registering Toluna member: ${memberCode}`);
    console.log(`Using panel GUID: ${panelGuid}`);
    console.log(`Country: ${country}`);
    console.log(`Member data:`, JSON.stringify(finalMemberData, null, 2));
    
    const response = await axios.post(url, finalMemberData, {
      headers: {
        'Accept': 'application/json;version=2.0',
        'Content-Type': 'application/json;version=2.0'
      },
      timeout: 30000
    });

    console.log(`Member registration status: ${response.status}`);
    return { success: true, memberCode };
  } catch (error) {
    console.error('Toluna member registration error:', error.response?.data || error.message);
    return { success: false, error: error.response?.data || error.message };
  }
};

// Add demographics to member with extracted data
const updateMemberDemographics = async (memberCode, panelGuid, memberData = {}) => {
  try {
    const url = 'https://training.ups.toluna.com/IntegratedPanelService/api/Respondent';
    
    // Map gender to Toluna values
    let genderAnswerId = 2000247; // Default to Male
    if (memberData.gender) {
      const genderLower = memberData.gender.toLowerCase();
      if (genderLower.includes('female') || genderLower.includes('woman')) {
        genderAnswerId = 2000248; // Female
      } else if (genderLower.includes('male') || genderLower.includes('man')) {
        genderAnswerId = 2000247; // Male
      }
    }
    
    // Calculate age group from DOB if available
    let ageAnswerId = 2006352; // Default: 25-34
    if (memberData.dob) {
      const birthYear = new Date(memberData.dob).getFullYear();
      const currentYear = new Date().getFullYear();
      const age = currentYear - birthYear;
      
      if (age >= 18 && age <= 24) {
        ageAnswerId = 2006351; // 18-24
      } else if (age >= 25 && age <= 34) {
        ageAnswerId = 2006352; // 25-34
      } else if (age >= 35 && age <= 44) {
        ageAnswerId = 2006353; // 35-44
      } else if (age >= 45 && age <= 54) {
        ageAnswerId = 2006354; // 45-54
      } else if (age >= 55 && age <= 64) {
        ageAnswerId = 2006355; // 55-64
      } else if (age >= 65) {
        ageAnswerId = 2006356; // 65+
      }
    }
    
    const updateData = {
      PartnerGUID: panelGuid,
      MemberCode: memberCode,
      AnsweredQuestions: [
        {
          QuestionID: 1001007, // Gender
          AnswerID: genderAnswerId
        },
        {
          QuestionID: 1001538, // Age
          AnswerID: ageAnswerId
        }
      ]
    };

    console.log(`Adding demographics to member: ${memberCode}`);
    console.log(`Using panel GUID: ${panelGuid}`);
    console.log(`Demographics data:`, JSON.stringify(updateData, null, 2));

    const response = await axios.put(url, updateData, {
      headers: {
        'Accept': 'application/json;version=2.0',
        'Content-Type': 'application/json;version=2.0'
      },
      timeout: 30000
    });

    console.log(`Demographics added, status: ${response.status}`);
    return { success: true };
  } catch (error) {
    console.error('Toluna demographics error:', error.response?.data || error.message);
    return { success: false, error: error.response?.data || error.message };
  }
};

// Generate survey invite
const generateSurveyInvite = async (memberCode, quotaId, panelGuid) => {
  try {
    const baseUrl = process.env.TOLUNA_IP_ES_URL || 'https://training.ups.toluna.com/IPExternalSamplingService';
    const url = `${baseUrl}/ExternalSample/${panelGuid}/${memberCode}/Invite/${quotaId}`;
    
    console.log(`Generating invite for quota: ${quotaId}`);
    console.log(`Using panel GUID: ${panelGuid}`);
    console.log(`Member code: ${memberCode}`);
    console.log(`Full URL: ${url}`);
    
    const response = await axios.get(url, {
      headers: {
        'API_AUTH_KEY': process.env.TOLUNA_API_KEY,
        'Accept': 'application/json;version=2.0',
        'Content-Type': 'application/json;version=2.0'
      },
      timeout: 30000
    });

    console.log(`Survey invite status: ${response.status}`);
    console.log(`Response data:`, JSON.stringify(response.data, null, 2));
    
    // Validate response has required fields
    if (!response.data.URL) {
      throw new Error('Invalid response: missing URL field');
    }
    
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Toluna invite generation error:');
    console.error('Status:', error.response?.status);
    console.error('Status Text:', error.response?.statusText);
    console.error('Response Data:', error.response?.data);
    console.error('Request URL:', error.config?.url);
    console.error('Request Headers:', error.config?.headers);
    
    if (error.response?.status === 400) {
      return { 
        success: false, 
        error: `Bad Request: ${error.response.data?.Result || error.response.data || 'Invalid parameters'}`,
        errorCode: error.response.data?.ResultCode
      };
    } else if (error.response?.status === 403) {
      return { 
        success: false, 
        error: 'Forbidden: Invalid API_AUTH_KEY'
      };
    } else if (error.response?.status === 500) {
      return { 
        success: false, 
        error: 'Internal Server Error: Toluna service issue'
      };
    }
    
    return { 
      success: false, 
      error: error.response?.data || error.message 
    };
  }
};

// Main survey start endpoint - UPDATED to handle member data from URL parameters
// router.get('/survey/start', async (req, res) => {
//   try {
//     const { pid, test, zid, dob, postal, gender } = req.query;
    
//     if (!pid) {
//       return res.status(400).json({ error: 'Project ID required' });
//     }

//     // Extract member data from URL parameters
//     const memberData = {
//       dob: dob,
//       postal: postal,
//       gender: gender
//     };

//     console.log('Extracted member data from URL:', memberData);

//     // Get project data first to determine country
//     const project = await Project.findById(pid);
    
//     if (!project || !project.isApiProject || !project.tolunaConfig) {
//       return res.status(404).json({ 
//         error: 'Project not found or not an API project or missing Toluna config' 
//       });
//     }

//     // Get country-specific panel GUID
//     console.log('Getting panel GUID for country:', project.country);
//     const panelGuid = getPanelGuid(project.country);
//     console.log('Panel GUID result:', panelGuid);
    
//     if (!panelGuid) {
//       return res.status(500).json({ 
//         error: `Panel GUID not configured for country: ${project.country}` 
//       });
//     }

//     // Validate Toluna config
//     console.log('Toluna config:', project.tolunaConfig);
//     const quotaId = project.tolunaConfig.quotaId;
//     console.log('Quota ID:', quotaId, 'Type:', typeof quotaId);

//     if (!quotaId) {
//       return res.status(500).json({ 
//         error: 'Missing quotaId in project Toluna configuration' 
//       });
//     }

//     // Generate member code from zid parameter or create random one
//     const memberCode = getMemberCode(zid);
//     console.log(`Using member code: ${memberCode} (from zid: ${zid})`);
//     console.log(`Project country: ${project.country}`);
//     console.log(`Using panel GUID: ${panelGuid}`);

//     // Validation check before API calls
//     console.log('Final validation:', {
//       memberCode: memberCode,
//       quotaId: quotaId,
//       panelGuid: panelGuid,
//       memberCodeLength: memberCode.length,
//       quotaIdIsNumber: !isNaN(parseInt(quotaId)),
//       memberData: memberData
//     });
    
//     // Step 1: Register member with extracted data
//     const registrationResult = await registerTolunaMember(memberCode, panelGuid, project.country, memberData);
//     if (!registrationResult.success) {
//       return res.status(500).json({ error: 'Failed to register member: ' + registrationResult.error });
//     }

//     // Step 2: Add demographics with extracted data
//     const demographicsResult = await updateMemberDemographics(memberCode, panelGuid, memberData);
//     if (!demographicsResult.success) {
//       console.warn('Demographics update failed, but continuing:', demographicsResult.error);
//     }

//     // Step 3: Generate survey invite
//     const inviteResult = await generateSurveyInvite(memberCode, quotaId, panelGuid);
//     if (!inviteResult.success) {
//       return res.status(500).json({ error: 'Failed to generate invite: ' + inviteResult.error });
//     }

//     // Update project metrics
//     await Project.findByIdAndUpdate(pid, {
//       $inc: { 'metrics.totalStarts': 1 }
//     });

//     // Redirect to Toluna survey
//     res.redirect(inviteResult.data.URL);

//   } catch (error) {
//     console.error('Toluna survey start error:', error);
//     res.status(500).json({ error: 'Failed to start Toluna survey: ' + error.message });
//   }
// });
// Main survey start endpoint - UPDATED to redirect to prescreen if enabled
router.get('/survey/start', async (req, res) => {
  try {
    const { pid, test, zid, dob, postal, gender } = req.query;
    
    if (!pid) {
      return res.status(400).json({ error: 'Project ID required' });
    }

    // Get project data first
    const project = await Project.findById(pid);
    
    if (!project || !project.isApiProject || !project.tolunaConfig) {
      return res.status(404).json({ 
        error: 'Project not found or not an API project or missing Toluna config' 
      });
    }

    // CHECK IF PRESCREEN IS ENABLED - NEW CODE
    if (project.preScreenConfig?.enabled) {
      // Generate identifier like test template does
      const identifier = zid && zid !== '[identifier]' ? zid : `test_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
      
      // Redirect to prescreen URL
      const prescreenUrl = `http://localhost:5173/prescreen/${pid}/${identifier}${test ? '?test=true' : ''}`;
      return res.redirect(prescreenUrl);
    }

    // If no prescreen, continue with original Toluna flow
    const memberData = { dob, postal, gender };

    console.log('Getting panel GUID for country:', project.country);
    const panelGuid = getPanelGuid(project.country);
    
    if (!panelGuid) {
      return res.status(500).json({ 
        error: `Panel GUID not configured for country: ${project.country}` 
      });
    }

    const quotaId = project.tolunaConfig.quotaId;
    if (!quotaId) {
      return res.status(500).json({ 
        error: 'Missing quotaId in project Toluna configuration' 
      });
    }

    const memberCode = getMemberCode(zid);

    // Step 1: Register member
    const registrationResult = await registerTolunaMember(memberCode, panelGuid, project.country, memberData);
    if (!registrationResult.success) {
      return res.status(500).json({ error: 'Failed to register member: ' + registrationResult.error });
    }

    // Step 2: Add demographics
    const demographicsResult = await updateMemberDemographics(memberCode, panelGuid, memberData);
    if (!demographicsResult.success) {
      console.warn('Demographics update failed, but continuing:', demographicsResult.error);
    }

    // Step 3: Generate survey invite
    const inviteResult = await generateSurveyInvite(memberCode, quotaId, panelGuid);
    if (!inviteResult.success) {
      return res.status(500).json({ error: 'Failed to generate invite: ' + inviteResult.error });
    }

    // Update project metrics
    await Project.findByIdAndUpdate(pid, {
      $inc: { 'metrics.totalStarts': 1 }
    });

    // Redirect to Toluna survey
    res.redirect(inviteResult.data.URL);

  } catch (error) {
    console.error('Toluna survey start error:', error);
    res.status(500).json({ error: 'Failed to start Toluna survey: ' + error.message });
  }
});
module.exports = router;

```

prescreensection.jsx 

```jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { prescreenAPI, apiCall } from '../api';

const PreScreenSection = ({ project, projectId, onProjectUpdate }) => {
  const [preScreenEnabled, setPreScreenEnabled] = useState(
    project.preScreenConfig?.enabled || false
  );
  const [selectedTemplate, setSelectedTemplate] = useState(
    project.preScreenConfig?.templateId || ''
  );
  const [availableTemplates, setAvailableTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);

  // Fetch available templates
  useEffect(() => {
    if (showTemplateSelector || preScreenEnabled) {
      fetchAvailableTemplates();
    }
  }, [showTemplateSelector, preScreenEnabled]);

  const fetchAvailableTemplates = async () => {
    setLoadingTemplates(true);
    try {
      const response = await apiCall(() => prescreenAPI.getAvailableTemplates(projectId));
      if (response.success) {
        setAvailableTemplates(response.data);
      } else {
        toast.error('Failed to fetch pre-screen templates');
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
      toast.error('Error loading templates');
    } finally {
      setLoadingTemplates(false);
    }
  };

  const handleEnablePreScreen = async (enabled) => {
    if (enabled) {
      setShowTemplateSelector(true);
    } else {
      // Disable pre-screen
      const result = await apiCall(() => prescreenAPI.configurePrescreen(projectId, {
        enabled: false,
        templateId: null,
        templateName: null
      }));

      if (result.success) {
        setPreScreenEnabled(false);
        setSelectedTemplate('');
        setShowTemplateSelector(false);
        toast.success('Pre-screen disabled successfully');
        if (onProjectUpdate) onProjectUpdate();
      } else {
        toast.error('Failed to disable pre-screen');
      }
    }
  };

  const handleTemplateSelect = async (templateId) => {
    const selectedTemplateData = availableTemplates.find(t => t._id === templateId);
    
    if (!selectedTemplateData) {
      toast.error('Template not found');
      return;
    }

    const result = await apiCall(() => prescreenAPI.configurePrescreen(projectId, {
      enabled: true,
      templateId: templateId,
      templateName: selectedTemplateData.name
    }));

    if (result.success) {
      setPreScreenEnabled(true);
      setSelectedTemplate(templateId);
      setShowTemplateSelector(false);
      toast.success(`Pre-screen template "${selectedTemplateData.name}" assigned successfully`);
      if (onProjectUpdate) onProjectUpdate();
    } else {
      toast.error('Failed to assign pre-screen template');
    }
  };

  const handlePreviewPreScreen = () => {
    if (selectedTemplate) {
      const previewUrl = `/prescreen/${projectId}/preview?templateId=${selectedTemplate}`;
      window.open(previewUrl, '_blank');
    }
  };

  const handleViewAnalytics = async () => {
    try {
      const response = await apiCall(() => prescreenAPI.getPrescreenAnalytics(projectId));
      if (response.success) {
        const analytics = response.data;
        toast.info(`PreScreen Analytics: ${analytics.totalResponses} total responses, ${analytics.completedResponses} completed`);
      } else {
        toast.error('Failed to fetch analytics');
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Error loading analytics');
    }
  };

  return (
    <div className="mt-8 border-t pt-6">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Pre-Screen Configuration</h3>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">Enable Pre-Screen:</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={preScreenEnabled}
                onChange={(e) => handleEnablePreScreen(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>

        {preScreenEnabled && !showTemplateSelector && selectedTemplate && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-green-800">Pre-Screen Active</h4>
                <p className="text-sm text-green-600 mt-1">
                  Template: {project.preScreenConfig?.templateName || 'Unknown Template'}
                </p>
                <p className="text-xs text-green-500 mt-1">
                  Users will see pre-screen questions before accessing the survey
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleViewAnalytics}
                  className="px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700"
                >
                  Analytics
                </button>
                <button
                  onClick={handlePreviewPreScreen}
                  className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                >
                  Preview
                </button>
                <button
                  onClick={() => setShowTemplateSelector(true)}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                  Change Template
                </button>
              </div>
            </div>
          </div>
        )}

        {showTemplateSelector && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 mb-3">Select Pre-Screen Template</h4>
              
              {loadingTemplates ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                </div>
              ) : availableTemplates.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-gray-600 mb-3">No pre-screen templates found</p>
                  <button
                    onClick={() => window.open('/prescreen-templates', '_blank')}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Create New Template
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {availableTemplates.map((template) => (
                    <div
                      key={template._id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h5 className="font-medium text-gray-900">{template.name}</h5>
                          {template.description && (
                            <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                          )}
                          <div className="text-xs text-gray-500 mt-2">
                            {template.questions?.length || 0} questions • Page size: {template.pageSize || 10}
                          </div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => {
                              // Preview template functionality
                              window.open(`/prescreen/template-preview/${template._id}`, '_blank');
                            }}
                            className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
                          >
                            Preview
                          </button>
                          <button
                            onClick={() => handleTemplateSelect(template._id)}
                            className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                          >
                            Use Template
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowTemplateSelector(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {!preScreenEnabled && !showTemplateSelector && (
          <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-lg">
            <div className="text-gray-400 mb-2">
              <svg className="mx-auto h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-gray-600">Pre-screen is disabled for this project</p>
            <p className="text-sm text-gray-500 mt-1">
              Enable pre-screen to show questions before users access the survey
            </p>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3 text-sm">
              <p className="text-blue-700">
                <strong>How it works:</strong> When pre-screen is enabled, users clicking on your survey links will first see the selected questionnaire. 
                After completing the pre-screen questions, they'll be automatically redirected to the actual survey.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreScreenSection;
```

prescreensurvey.jsx

```jsx
import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';

const PrescreenSurvey = () => {
  const { projectId, identifier } = useParams();
  const [searchParams] = useSearchParams();
  const [project, setProject] = useState(null);
  const [template, setTemplate] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const isTest = searchParams.get('test') === 'true';

  useEffect(() => {
    fetchPrescreenData();
  }, [projectId, identifier]);

  const fetchPrescreenData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
      }, 10000);
      
      const response = await fetch(`http://localhost:5001/api/prescreen/${projectId}/${identifier}?test=${isTest}`, {
        method: 'GET',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        if (result.redirect) {
          window.location.href = `http://localhost:5001${result.redirectUrl}`;
          return;
        }
        
        if (result.data) {
          setProject(result.data.project);
          setTemplate(result.data.template);
        }
      } else {
        setError(result.error?.message || 'Failed to load prescreen');
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        setError('Request timed out after 10 seconds');
      } else {
        setError('Failed to load prescreen data: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const getCurrentPageQuestions = () => {
    if (!template || !template.questions) return [];
    const pageSize = template.pageSize || 10;
    const start = currentPage * pageSize;
    const end = start + pageSize;
    return template.questions.slice(start, end);
  };

  const handleResponseChange = (questionId, answer) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const submitData = {
        responses: Object.keys(responses).map(questionId => {
          const question = template.questions.find(q => q._id === questionId);
          return {
            questionId,
            questionText: question?.questionText || '',
            answer: responses[questionId]
          };
        }),
        isTest
      };

      const response = await fetch(`http://localhost:5001/api/prescreen/${projectId}/${identifier}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(submitData)
      });

      const result = await response.json();

      if (result.success) {
        window.location.href = result.data.redirectUrl;
      } else {
        setError('Failed to submit prescreen: ' + (result.error?.message || 'Unknown error'));
      }
    } catch (error) {
      setError('Failed to submit prescreen: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-2xl shadow-lg">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg font-medium">Loading pre-screen questions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-2xl shadow-lg max-w-md">
          <div className="bg-red-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-red-600 mb-4 font-medium">Error: {error}</p>
          <button 
            onClick={fetchPrescreenData}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-200 font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!project || !template) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-2xl shadow-lg">
          <p className="text-gray-600 text-lg">Pre-screen not available. Redirecting...</p>
        </div>
      </div>
    );
  }

  const pageSize = template.pageSize || 10;
  const currentQuestions = getCurrentPageQuestions();
  const totalPages = Math.ceil(template.questions.length / pageSize);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <div className="text-center">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {/* <h1 className="text-3xl font-bold mb-2">{project.projectName}</h1> */}
              </div>
              {/* <h2 className="text-xl text-gray-600 mb-4">Pre-Screen Questionnaire</h2> */}
              {isTest && (
                <div className="inline-flex items-center px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Test Mode
                </div>
              )}
              <div className="mt-4 bg-gray-100 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-full transition-all duration-300 ease-out"
                  style={{ width: `${((currentPage + 1) / totalPages) * 100}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Page {currentPage + 1} of {totalPages}
              </p>
            </div>
          </div>

          {/* Questions */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {currentQuestions.map((question, index) => (
              <QuestionInput
                key={question._id}
                question={question}
                value={responses[question._id] || ''}
                onChange={(value) => handleResponseChange(question._id, value)}
                questionNumber={currentPage * pageSize + index + 1}
                isRequired={question.isRequired}
              />
            ))}

            {/* Navigation */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mt-8">
              <div className="flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                  disabled={currentPage === 0}
                  className="flex items-center px-6 py-3 bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50 hover:bg-gray-300 transition-all duration-200 font-medium"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Previous
                </button>

                <div className="text-sm text-gray-500 font-medium">
                  Question {currentPage * pageSize + 1} - {Math.min((currentPage + 1) * pageSize, template.questions.length)} of {template.questions.length}
                </div>

                {currentPage < totalPages - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentPage(prev => prev + 1)}
                    className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-medium"
                  >
                    Next
                    <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg disabled:opacity-50 hover:from-green-700 hover:to-emerald-700 transition-all duration-200 font-medium shadow-lg"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit & Continue
                        <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const QuestionInput = ({ question, value, onChange, questionNumber, isRequired }) => {
  const renderInput = () => {
    switch (question.controlType) {
      case 'Single Select':
        return (
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <label key={index} className="flex items-center space-x-3 p-3 rounded-lg border-2 border-gray-200 hover:border-blue-300 cursor-pointer transition-all duration-200 bg-gray-50 hover:bg-blue-50">
                <input
                  type="radio"
                  name={question._id}
                  value={option.text}
                  checked={value === option.text}
                  onChange={(e) => onChange(e.target.value)}
                  required={isRequired}
                  className="w-5 h-5 text-blue-600 border-2 border-gray-300 focus:ring-blue-500 focus:ring-2"
                />
                <span className="text-gray-700 font-medium">{option.text}</span>
              </label>
            ))}
          </div>
        );

      case 'Multi Select':
        return (
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <label key={index} className="flex items-center space-x-3 p-3 rounded-lg border-2 border-gray-200 hover:border-blue-300 cursor-pointer transition-all duration-200 bg-gray-50 hover:bg-blue-50">
                <input
                  type="checkbox"
                  value={option.text}
                  checked={Array.isArray(value) && value.includes(option.text)}
                  onChange={(e) => {
                    const currentValues = Array.isArray(value) ? value : [];
                    if (e.target.checked) {
                      onChange([...currentValues, option.text]);
                    } else {
                      onChange(currentValues.filter(v => v !== option.text));
                    }
                  }}
                  className="w-5 h-5 text-blue-600 border-2 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <span className="text-gray-700 font-medium">{option.text}</span>
              </label>
            ))}
          </div>
        );

      case 'Text Input':
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            required={isRequired}
            className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50 text-gray-800 font-medium"
            placeholder="Enter your answer"
          />
        );

      case 'Number Input':
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            required={isRequired}
            className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50 text-gray-800 font-medium"
            placeholder="Enter a number"
          />
        );
        case 'Date Input':
            return (
              <input
                type="date"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                required={isRequired}
                className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50 text-gray-800 font-medium"
                max={new Date().toISOString().split('T')[0]}
              />
            );
      case 'Rating Scale':
        return (
          <div className="flex justify-center space-x-4">
            {[1, 2, 3, 4, 5].map(rating => (
              <label key={rating} className="flex flex-col items-center space-y-2 p-3 rounded-lg border-2 border-gray-200 hover:border-blue-300 cursor-pointer transition-all duration-200 bg-gray-50 hover:bg-blue-50">
                <input
                  type="radio"
                  name={question._id}
                  value={rating}
                  checked={value == rating}
                  onChange={(e) => onChange(e.target.value)}
                  required={isRequired}
                  className="w-5 h-5 text-blue-600 border-2 border-gray-300 focus:ring-blue-500 focus:ring-2"
                />
                <span className="text-lg font-bold text-gray-700">{rating}</span>
              </label>
            ))}
          </div>
        );

      default:
        return <div className="text-red-500 font-medium">Unsupported question type</div>;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
      <div className="mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
              {questionNumber}
            </div>
            <h3 className="text-xl font-bold text-gray-800">
              {question.title}
              {isRequired && <span className="text-red-500 ml-2">*</span>}
            </h3>
          </div>
          <div className="bg-gray-100 px-3 py-1 rounded-full text-xs font-medium text-gray-600">
            {question.controlType}
          </div>
        </div>
        <p className="text-gray-600 text-lg leading-relaxed ml-11">{question.questionText}</p>
      </div>
      {renderInput()}
    </div>
  );
};

export default PrescreenSurvey;
```

PreScreenTemplate.jsx

```jsx
import React, { useState, useEffect } from 'react';
import { preScreenTemplateAPI, preScreenAPI, apiCall } from '../api';
import { toast } from 'sonner';
 
const PreScreenTemplate = () => {
  const [templates, setTemplates] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState('list');
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [templateToDelete, setTemplateToDelete] = useState(null);
  const [viewingTemplate, setViewingTemplate] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
 
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    questions: [],
    pageSize: 10
  });
 
  useEffect(() => {
    fetchData();
  }, []);
 
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [templatesResponse, questionsResponse] = await Promise.all([
        apiCall(() => preScreenTemplateAPI.getTemplates()),
        apiCall(() => preScreenAPI.getQuestions())
      ]);
  
      // Add debugging
      console.log('Templates Response:', templatesResponse);
      console.log('Questions Response:', questionsResponse);
      console.log('Templates data type:', typeof templatesResponse?.data);
      console.log('Templates is array:', Array.isArray(templatesResponse?.data));
      console.log('Questions data type:', typeof questionsResponse?.data);
      console.log('Questions is array:', Array.isArray(questionsResponse?.data));
  
      if (templatesResponse.success) {
        // Ensure we always set an array
        const templatesData = Array.isArray(templatesResponse.data) ? 
          templatesResponse.data : 
          Array.isArray(templatesResponse.data?.data) ? 
          templatesResponse.data.data : [];
        
        console.log('Setting templates to:', templatesData);
        setTemplates(templatesData);
      } else {
        console.error('Templates fetch failed:', templatesResponse.error);
        toast.error('Failed to fetch templates');
        setTemplates([]); // Always ensure it's an array
      }
  
      if (questionsResponse.success) {
        // Ensure we always set an array
        const questionsData = Array.isArray(questionsResponse.data) ? 
          questionsResponse.data : 
          Array.isArray(questionsResponse.data?.data) ? 
          questionsResponse.data.data : [];
        
        console.log('Setting questions to:', questionsData);
        setQuestions(questionsData);
      } else {
        console.error('Questions fetch failed:', questionsResponse.error);
        toast.error('Failed to fetch questions');
        setQuestions([]); // Always ensure it's an array
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
      // Always ensure arrays on error
      setTemplates([]);
      setQuestions([]);
    } finally {
      setIsLoading(false);
    }
  };
 
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };
 
  const handleQuestionToggle = (questionId) => {
    setFormData(prevState => {
      const isSelected = prevState.questions.includes(questionId);
      
      if (isSelected) {
        return {
          ...prevState,
          questions: prevState.questions.filter(id => id !== questionId)
        };
      } else {
        return {
          ...prevState,
          questions: [...prevState.questions, questionId]
        };
      }
    });
  };
 
  const handleSelectAll = () => {
    if (formData.questions.length === questions.length) {
      // Deselect all
      setFormData(prevState => ({
        ...prevState,
        questions: []
      }));
    } else {
      // Select all
      setFormData(prevState => ({
        ...prevState,
        questions: questions.map(q => q._id)
      }));
    }
  };
 
  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error('Template name is required');
      return false;
    }
    
    if (formData.questions.length === 0) {
      toast.error('At least one question is required');
      return false;
    }
    
    return true;
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      let response;
      
      if (editingTemplate) {
        response = await apiCall(() =>
          preScreenTemplateAPI.updateTemplate(editingTemplate._id, formData)
        );
      } else {
        response = await apiCall(() =>
          preScreenTemplateAPI.createTemplate(formData)
        );
      }
      
      if (response.success) {
        toast.success(editingTemplate ? 'Template updated successfully!' : 'Template created successfully!');
        await fetchData();
        resetForm();
        setView('list');
      } else {
        toast.error(response.error.message || 'Failed to save template');
      }
    } catch (error) {
      console.error('Error saving template:', error);
      toast.error('Failed to save template. Please try again.');
    }
  };
 
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      questions: [],
      pageSize: 10
    });
    setEditingTemplate(null);
  };
 
  const handleEdit = (template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      description: template.description || '',
      questions: template.questions.map(q => q._id),
      pageSize: template.pageSize || 10
    });
    setView('form');
  };
 
  const handleViewTemplate = (template) => {
    setViewingTemplate(template);
  };
 
  const handleDeleteClick = (template) => {
    setTemplateToDelete(template);
  };
 
  const confirmDelete = async () => {
    if (!templateToDelete) return;
 
    try {
      const response = await apiCall(() =>
        preScreenTemplateAPI.deleteTemplate(templateToDelete._id)
      );
      
      if (response.success) {
        toast.success('Template deleted successfully!');
        await fetchData();
      } else {
        toast.error(response.error.message || 'Failed to delete template');
      }
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Failed to delete template. Please try again.');
    } finally {
      setTemplateToDelete(null);
    }
  };
 
  const cancelDelete = () => {
    setTemplateToDelete(null);
  };
 
  const closeViewModal = () => {
    setViewingTemplate(null);
  };
 
//   const filteredTemplates = templates.filter(template =>
//     template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     (template.description && template.description.toLowerCase().includes(searchTerm.toLowerCase()))
//   );
const filteredTemplates = (Array.isArray(templates) ? templates : []).filter(template => {
    if (!template || typeof template !== 'object') return false;
    
    const nameMatch = template.name && 
      template.name.toLowerCase().includes(searchTerm.toLowerCase());
    const descMatch = template.description && 
      template.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    return nameMatch || descMatch;
  });
 
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
 
  if (view === 'list') {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Pre-Screen Templates</h2>
          <button
            onClick={() => setView('form')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Create New Template
          </button>
        </div>
 
        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative w-full max-w-sm p-[2px] rounded-md transition-all
                focus-within:bg-gradient-to-r focus-within:from-blue-600 focus-within:to-purple-600">
            <div className="bg-white rounded-md w-full border border-gray-300
                          focus-within:border-transparent relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none
                            text-gray-400 transition-colors duration-200
                            group-focus-within:text-blue-600">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817
                       4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              
              <input
                type="text"
                placeholder="Search Templates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-10 py-2 rounded-md leading-5
                          bg-white text-gray-800 placeholder-gray-500
                          border-none focus:outline-none"
              />
          
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center
                            text-gray-400 hover:text-gray-600
                            transition-colors duration-200"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
 
          <p className="mt-1 text-sm text-gray-500">
            {filteredTemplates.length} of {templates.length} templates found
          </p>
        </div>
 
        {filteredTemplates.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            {searchTerm ? (
              <div>
                <p className="text-gray-600">No templates found matching "{searchTerm}"</p>
                <button
                  onClick={() => setSearchTerm('')}
                  className="mt-2 text-blue-600 hover:text-blue-800"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <p className="text-gray-600">No templates found. Create your first template!</p>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Questions</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Page Size</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTemplates.map((template) => (
                  <tr key={template._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      <button
                        onClick={() => handleViewTemplate(template)}
                        className="text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {template.name}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{template.description || 'No description'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{template.questions.length}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{template.pageSize}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleEdit(template)}
                        className="text-indigo-600 hover:text-indigo-900 mr-3"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteClick(template)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
 
        {/* Template Details Modal */}
        {viewingTemplate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">{viewingTemplate.name}</h3>
                <button
                  onClick={closeViewModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {viewingTemplate.description && (
                <p className="text-gray-600 mb-4">{viewingTemplate.description}</p>
              )}
              
              <div className="mb-4">
                <span className="font-medium">Page Size:</span> {viewingTemplate.pageSize}
              </div>
              
              <h4 className="font-medium text-gray-700 mb-3">Questions ({viewingTemplate.questions.length})</h4>
              
              <div className="space-y-4">
                {viewingTemplate.questions.map((question, index) => (
                  <div key={question._id} className="border rounded-md p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h5 className="font-medium text-gray-800">
                        {index + 1}. {question.title}
                      </h5>
                      <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {question.controlType}
                      </div>
                    </div>
                    
                    <p className="text-gray-600 mb-3">{question.questionText}</p>
                    
                    <div className="text-xs text-gray-500 mb-3">
                      <span className="font-medium">Country:</span> {question.country} |
                      <span className="font-medium"> Language:</span> {question.language} |
                      <span className="font-medium"> Required:</span> {question.isRequired ? 'Yes' : 'No'}
                    </div>
                    
                    {question.options && question.options.length > 0 && (
                      <div>
                        <h6 className="font-medium text-gray-700 text-sm mb-1">Options:</h6>
                        <ul className="text-sm text-gray-600">
                          {question.options.map((option, optIndex) => (
                            <li key={optIndex} className="flex items-center">
                              {option.isCorrect && (
                                <svg className="h-4 w-4 text-green-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              )}
                              {option.text}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              <div className="mt-6 flex justify-end">
                <button
                  onClick={closeViewModal}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
 
        {/* Delete Confirmation Modal */}
        {templateToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-96">
              <h3 className="text-lg font-bold mb-4">Confirm Deletion</h3>
              <p className="text-gray-700 mb-6">Are you sure you want to delete the template "{templateToDelete.name}"? This action cannot be undone.</p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={cancelDelete}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
 
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {editingTemplate ? 'Edit Template' : 'Create New Template'}
        </h2>
        <button
          onClick={() => {
            resetForm();
            setView('list');
          }}
          className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
        >
          Back to List
        </button>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6 text-gray-700">
        <div className="flex flex-col">
          <label htmlFor="name" className="font-medium text-gray-700 mb-1">
            Template Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter a name for the template"
            className="border rounded-md p-2 border-gray-300"
          />
        </div>
 
        <div className="flex flex-col">
          <label htmlFor="description" className="font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter a description for the template"
            rows={2}
            className="border rounded-md p-2 border-gray-300"
          />
        </div>
 
        <div className="flex flex-col">
          <label htmlFor="pageSize" className="font-medium text-gray-700 mb-1">
            Page Size (Questions per page)
          </label>
          <input
            type="number"
            id="pageSize"
            name="pageSize"
            value={formData.pageSize}
            onChange={handleChange}
            min="1"
            max="100"
            className="border rounded-md p-2 border-gray-300 w-24"
          />
        </div>
 
        <div className="flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <label className="font-medium text-gray-700">
              Select Questions *
            </label>
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              {formData.questions.length === questions.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
          
          {questions.length === 0 ? (
            <p className="text-gray-500 italic">No questions available. Please create questions first.</p>
          ) : (
            <div className="border rounded-md p-4 max-h-96 overflow-y-auto">
              {questions.map((question) => (
                <div key={question._id} className="flex items-start mb-3">
                  <input
                    type="checkbox"
                    id={`question-${question._id}`}
                    checked={formData.questions.includes(question._id)}
                    onChange={() => handleQuestionToggle(question._id)}
                    className="h-4 w-4 text-blue-600 mt-1"
                  />
                  <label htmlFor={`question-${question._id}`} className="ml-2 block">
                    <span className="font-medium">{question.title}</span>
                    <p className="text-sm text-gray-500 mt-1">{question.questionText}</p>
                    <div className="text-xs text-gray-400 mt-1">
                      {question.country} | {question.language} | {question.controlType}
                    </div>
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>
 
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => {
              resetForm();
              setView('list');
            }}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {editingTemplate ? 'Update Template' : 'Create Template'}
          </button>
        </div>
      </form>
    </div>
  );
};
 
export default PreScreenTemplate;
 
```

QuestionForm.jsx

```jsx
import React, { useState, useEffect, useMemo } from 'react';
import { preScreenAPI, utilsAPI, apiCall } from '../api';
import { toast } from 'sonner';
 
const QuestionForm = () => {
  const [formData, setFormData] = useState({
    country: '',
    language: '',
    controlType: '',
    title: '',
    questionText: '',
    options: [{ text: '', isCorrect: false }],
    isRequired: true
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [view, setView] = useState('list');
  const [countries, setCountries] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [questionToDelete, setQuestionToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
 
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        await Promise.all([fetchQuestions(), fetchCountries(), fetchLanguages()]);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load data');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);
 
  // Smart search function with fuzzy matching
  const filteredQuestions = useMemo(() => {
    if (!searchTerm.trim()) return questions;
    
    const searchLower = searchTerm.toLowerCase().trim();
    
    return questions.filter(question => {
      // Check if search term is in title (fuzzy match)
      const titleMatch = question.title.toLowerCase().includes(searchLower);
      
      // Check if search term is in question text (fuzzy match)
      const textMatch = question.questionText.toLowerCase().includes(searchLower);
      
      // Check if search term matches any option text (fuzzy match)
      const optionMatch = question.options?.some(option =>
        option.text.toLowerCase().includes(searchLower)
      ) || false;
      
      // Check if search term matches control type
      const controlTypeMatch = question.controlType.toLowerCase().includes(searchLower);
      
      // Check if search term matches country
      const countryMatch = question.country.toLowerCase().includes(searchLower);
      
      // Check if search term matches language
      const languageMatch = question.language.toLowerCase().includes(searchLower);
      
      // Return true if any of these match
      return titleMatch || textMatch || optionMatch || controlTypeMatch || countryMatch || languageMatch;
    });
  }, [questions, searchTerm]);
 
  const fetchQuestions = async () => {
    try {
      const response = await apiCall(() => preScreenAPI.getQuestions());
      if (response.success) {
        // Handle both possible response structures
        const questionsData = Array.isArray(response.data) ? response.data : 
                             Array.isArray(response.data?.data) ? response.data.data : [];
        setQuestions(questionsData);
      } else {
        toast.error('Failed to fetch questions');
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
      toast.error('Error loading questions');
    }
  };
 
  const fetchCountries = async () => {
    try {
      const response = await apiCall(() => utilsAPI.getCountries());
      if (response.success) {
        setCountries(response.data);
      } else {
        toast.error('Failed to fetch countries');
      }
    } catch (error) {
      console.error('Error fetching countries:', error);
      toast.error('Error loading countries');
    }
  };
 
  const fetchLanguages = async () => {
    try {
      const response = await apiCall(() => utilsAPI.getLanguages());
      if (response.success) {
        setLanguages(response.data);
      } else {
        toast.error('Failed to fetch languages');
      }
    } catch (error) {
      console.error('Error fetching languages:', error);
      toast.error('Error loading languages');
    }
  };
 
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
 
  const handleOptionChange = (index, e) => {
    const { name, value, type, checked } = e.target;
    const newOptions = [...formData.options];
    newOptions[index][name] = type === 'checkbox' ? checked : value;
    
    setFormData(prevState => ({
      ...prevState,
      options: newOptions
    }));
  };
 
  const addOption = () => {
    setFormData(prevState => ({
      ...prevState,
      options: [...prevState.options, { text: '', isCorrect: false }]
    }));
  };
 
  const removeOption = (index) => {
    if (formData.options.length <= 1) return;
    setFormData(prevState => ({
      ...prevState,
      options: prevState.options.filter((_, i) => i !== index)
    }));
  };
 
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.country) newErrors.country = 'Country is required';
    if (!formData.language) newErrors.language = 'Language is required';
    if (!formData.controlType) newErrors.controlType = 'Control type is required';
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.questionText.trim()) newErrors.questionText = 'Question text is required';
    
    if (['Single Select', 'Multi Select'].includes(formData.controlType)) {
      if (!formData.options || formData.options.length === 0) {
        newErrors.options = 'At least one option is required';
      } else {
        formData.options.forEach((option, index) => {
          if (!option.text.trim()) {
            newErrors[`option-${index}`] = 'Option text cannot be empty';
          }
        });
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    setErrors({});
    
    try {
      const submissionData = { ...formData };
      
      if (!['Single Select', 'Multi Select'].includes(formData.controlType)) {
        submissionData.options = [];
      } else {
        submissionData.options = submissionData.options.filter(option =>
          option.text && option.text.trim() !== ''
        );
      }
      
      let response;
      
      if (editingQuestion) {
        response = await apiCall(
          () => preScreenAPI.updateQuestion(editingQuestion._id, submissionData)
        );
      } else {
        response = await apiCall(
          () => preScreenAPI.createQuestion(submissionData)
        );
      }
      
      if (response.success) {
        toast.success(editingQuestion ? 'Question updated successfully!' : 'Question added successfully!');
        await fetchQuestions();
        
        setTimeout(() => {
          resetForm();
          setView('list');
        }, 1000);
      } else {
        toast.error(response.error.message || 'Failed to save question');
      }
    } catch (error) {
      console.error('Error saving question:', error);
      toast.error('Failed to save question. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
 
  const resetForm = () => {
    setFormData({
      country: '',
      language: '',
      controlType: '',
      title: '',
      questionText: '',
      options: [{ text: '', isCorrect: false }],
      isRequired: true
    });
    setEditingQuestion(null);
    setErrors({});
  };
 
  const handleEdit = (question) => {
    setEditingQuestion(question);
    setFormData({
      country: question.country || '',
      language: question.language || '',
      controlType: question.controlType || '',
      title: question.title || '',
      questionText: question.questionText || '',
      options: question.options && question.options.length > 0
        ? question.options
        : [{ text: '', isCorrect: false }],
      isRequired: question.isRequired !== undefined ? question.isRequired : true
    });
    setView('form');
  };
  
  const handleDeleteClick = (question) => {
    setQuestionToDelete(question);
  };
  
  const confirmDelete = async () => {
    if (!questionToDelete) return;
 
    try {
      const response = await apiCall(() => preScreenAPI.deleteQuestion(questionToDelete._id));
      if (response.success) {
        toast.success('Question deleted successfully!');
        await fetchQuestions();
      } else {
        toast.error(response.error.message || 'Failed to delete question');
      }
    } catch (error) {
      console.error('Error deleting question:', error);
      toast.error('Failed to delete question. Please try again.');
    } finally {
      setQuestionToDelete(null);
    }
  };
 
  const cancelDelete = () => {
    setQuestionToDelete(null);
  };
 
  const showOptions = ['Single Select', 'Multi Select'].includes(formData.controlType);
 
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
 
  if (view === 'list') {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Survey Questions</h2>
          <button
            onClick={() => setView('form')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Add New Question
          </button>
        </div>
 
        <div className="mb-6">
         <div className="relative w-full max-w-sm p-[2px] rounded-md transition-all
                focus-within:bg-gradient-to-r focus-within:from-blue-600 focus-within:to-purple-600">
          <div className="bg-white rounded-md w-full border border-gray-300 focus-within:border-transparent relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none
                            text-gray-400 transition-colors duration-200 focus-within:text-blue-600">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817
                     4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
 
            <input
              type="text"
              placeholder="Search Questions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-10 py-2 rounded-md leading-5
                         bg-white text-gray-800 placeholder-gray-500
                         border-none focus:outline-none"
            />
 
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center
                           text-gray-400 hover:text-gray-600 transition-colors duration-200"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
 
          <p className="mt-1 text-sm text-gray-500">
            {filteredQuestions.length} of {questions.length} questions found
          </p>
        </div>
 
        {filteredQuestions.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            {searchTerm ? (
              <div>
                <p className="text-gray-600">No questions found matching "{searchTerm}"</p>
                <button
                  onClick={() => setSearchTerm('')}
                  className="mt-2 text-blue-600 hover:text-blue-800"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <p className="text-gray-600">No questions found. Create your first question!</p>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Country</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Language</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Required</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredQuestions.map((question) => (
                  <tr key={question._id}>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{question.title}</div>
                      <div className="text-sm text-gray-500 mt-1 line-clamp-2">{question.questionText}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{question.country}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{question.language}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{question.controlType}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {question.isRequired ? 'Yes' : 'No'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleEdit(question)}
                        className="text-indigo-600 hover:text-indigo-900 mr-3"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteClick(question)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
 
        {questionToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-96">
              <h3 className="text-lg font-bold mb-4">Confirm Deletion</h3>
              <p className="text-gray-700 mb-6">Are you sure you want to delete this question? This action cannot be undone.</p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={cancelDelete}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
 
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {editingQuestion ? 'Edit Question' : 'Add New Question'}
        </h2>
        <button
          onClick={() => {
            resetForm();
            setView('list');
          }}
          className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
        >
          Back to List
        </button>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col text-gray-700">
            <label htmlFor="country" className="font-medium text-gray-700 mb-1">
              Country *
            </label>
            <select
              id="country"
              name="country"
              value={formData.country}
              onChange={handleChange}
              className={`border rounded-md p-2 ${errors.country ? 'border-red-500' : 'border-gray-300'}`}
            >
              <option value="">Select Country</option>
              {countries.map((country) => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
            {errors.country && <span className="text-red-500 text-sm mt-1">{errors.country}</span>}
          </div>
 
          <div className="flex flex-col text-gray-700">
            <label htmlFor="language" className="font-medium text-gray-700 mb-1">
              Language *
            </label>
            <select
              id="language"
              name="language"
              value={formData.language}
              onChange={handleChange}
              className={`border rounded-md p-2 ${errors.language ? 'border-red-500' : 'border-gray-300'}`}
            >
              <option value="">Select Language</option>
              {languages.map((language) => (
                <option key={language} value={language}>{language}</option>
              ))}
            </select>
            {errors.language && <span className="text-red-500 text-sm mt-1">{errors.language}</span>}
          </div>
        </div>
 
        <div className="flex flex-col text-gray-700">
          <label htmlFor="controlType" className="font-medium text-gray-700 mb-1">
            Control Type *
          </label>
          <select
  id="controlType"
  name="controlType"
  value={formData.controlType}
  onChange={handleChange}
  className={`border rounded-md p-2 ${errors.controlType ? 'border-red-500' : 'border-gray-300'}`}
>
  <option value="">Select Control Type</option>
  <option value="Single Select">Single Select</option>
  <option value="Multi Select">Multi Select</option>
  <option value="Text Input">Text Input</option>
  <option value="Number Input">Number Input</option>
  <option value="Rating Scale">Rating Scale</option>
  <option value="Date Input">Date Input</option>
</select>
          {errors.controlType && <span className="text-red-500 text-sm mt-1">{errors.controlType}</span>}
        </div>
 
        <div className="flex flex-col text-gray-700">
          <label htmlFor="title" className="font-medium text-gray-700 mb-1">
            Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            maxLength={100}
            placeholder="Enter a short title for the question"
            className={`border rounded-md p-2 ${errors.title ? 'border-red-500' : 'border-gray-300'}`}
          />
          <div className="text-right text-sm text-gray-500 mt-1">
            {formData.title.length}/100
          </div>
          {errors.title && <span className="text-red-500 text-sm mt-1">{errors.title}</span>}
        </div>
 
        <div className="flex flex-col text-gray-700">
          <label htmlFor="questionText" className="font-medium text-gray-700 mb-1">
            Question Text *
          </label>
          <textarea
            id="questionText"
            name="questionText"
            value={formData.questionText}
            onChange={handleChange}
            placeholder="Enter the full question text"
            rows={3}
            className={`border rounded-md p-2 ${errors.questionText ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.questionText && <span className="text-red-500 text-sm mt-1">{errors.questionText}</span>}
        </div>
 
        {showOptions && (
          <div className="flex flex-col text-gray-700">
            <label className="font-medium text-gray-700 mb-1">
              Options {errors.options && <span className="text-red-500 text-sm">- {errors.options}</span>}
            </label>
            {formData.options.map((option, index) => (
              <div key={index} className="flex items-center gap-2 mb-2">
                <input
                  type="text"
                  name="text"
                  value={option.text}
                  onChange={(e) => handleOptionChange(index, e)}
                  placeholder="Option text"
                  className={`flex-1 border rounded-md p-2 ${errors[`option-${index}`] ? 'border-red-500' : 'border-gray-300'}`}
                />
                <label className="flex items-center gap-1 text-sm">
                  <input
                    type="checkbox"
                    name="isCorrect"
                    checked={option.isCorrect}
                    onChange={(e) => handleOptionChange(index, e)}
                    className="h-4 w-4 text-blue-600 text-gray-700"
                  />
                  Correct
                </label>
                <button
                  type="button"
                  onClick={() => removeOption(index)}
                  className="bg-red-500 text-white rounded-full h-6 w-6 flex items-center justify-center disabled:bg-gray-300 disabled:cursor-not-allowed"
                  disabled={formData.options.length <= 1}
                >
                  ×
                </button>
                {errors[`option-${index}`] && (
                  <span className="text-red-500 text-sm">{errors[`option-${index}`]}</span>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addOption}
              className="mt-2 border border-dashed border-blue-500 text-blue-500 rounded-md py-2 px-4 self-start hover:bg-blue-50"
            >
              + Add Option
            </button>
          </div>
        )}
 
        <div className="flex items-center">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isRequired"
              checked={formData.isRequired}
              onChange={handleChange}
              className="h-4 w-4 text-blue-600"
            />
            <span className="text-gray-700">Required Question</span>
          </label>
        </div>
 
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => {
              resetForm();
              setView('list');
            }}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:blue-700 disabled:bg-blue-300"
          >
            {isSubmitting ? 'Saving...' : (editingQuestion ? 'Update Question' : 'Add Question')}
          </button>
        </div>
      </form>
    </div>
  );
};
 
export default QuestionForm;
```

PROJECTDETAILS.JSX

```jsx

import React, { useState, useEffect, useMemo } from 'react';
import { Edit, Copy, RefreshCw, Download, Eye, Settings, Plus, Trash2,CheckCircle } from 'lucide-react';
import { projectAPI,preScreenTemplateAPI, apiCall, clientAPI } from '../api';
import { toast } from 'sonner';
import PreScreenSection from './PreScreenSection';
import PreScreenFilterComponent from './PreScreenFilterComponent';
const colors = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
];
const ProjectDetail = ({ projectId, onNavigate }) => {
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('detail');
    
    const [openForMapping, setOpenForMapping] = useState(true);
    const [showAddSupplier, setShowAddSupplier] = useState(false);
    const [showEditSupplierForm, setShowEditSupplierForm] = useState(false);
    const [supplierToEdit, setSupplierToEdit] = useState(null);
    const [showSupplierRedirectsModal, setShowSupplierRedirectsModal] = useState(false); 
    const [supplierForRedirectsView, setSupplierForRedirectsView] = useState(null);
    const [suppliers, setSuppliers] = useState([]);
    const [loadingSuppliers, setLoadingSuppliers] = useState(false);
    const [clientDataMap, setClientDataMap] = useState({});
    const [recentSessions, setRecentSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [errorSessions, setErrorSessions] = useState(null);
  const [templates, setTemplates] = useState([]);
const [loadingTemplates, setLoadingTemplates] = useState(false);
const [showAllTemplates, setShowAllTemplates] = useState(false);

// const fetchTemplates = async () => {
//   setLoadingTemplates(true);
//   try {
//     const response = await apiCall(() => preScreenTemplateAPI.getTemplates());
//     if (response.success) {
//       setTemplates(response.data);
//     }
//   } catch (error) {
//     toast.error('Failed to fetch templates');
//   } finally {
//     setLoadingTemplates(false);
//   }
// };
const fetchTemplates = async () => {
  setLoadingTemplates(true);
  try {
    const response = await apiCall(() => preScreenTemplateAPI.getTemplates());
    if (response.success) {
      // Handle the nested data structure
      const templatesData = response.data?.data || response.data || [];
      console.log('Setting templates:', templatesData);
      setTemplates(templatesData);
    }
  } catch (error) {
    toast.error('Failed to fetch templates');
  } finally {
    setLoadingTemplates(false);
  }
};
const handleAssignTemplate = async (templateId) => {
  try {
    const template = templates.find(t => t._id === templateId);
    
    // Use PATCH or ensure backend only updates preScreenConfig
    const response = await apiCall(() => 
      fetch(`http://localhost:5001/api/projects/${projectId}/prescreen-config`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          preScreenConfig: {
            enabled: true,
            templateId: templateId,
            templateName: template.name,
            redirectAfterSubmission: true
          }
        })
      })
    );
    
    if (response.ok) {
      toast.success('Template assigned successfully');
      loadProject(); // Refresh project data
    }
  } catch (error) {
    toast.error('Failed to assign template');
  }
};
  const getDisplayStatus = (status) => {
  const statusMap = {
    active: 'Active',
    inactive: 'InActive',
    rfq: 'RFQ',
    closed: 'Closed',
    invoiced: 'Invoiced',
    tracker: 'Tracker'
  };
  return statusMap[status?.toLowerCase()] || 'Active';
};

useEffect(() => {
  if (project?.isApiProject) {
    fetchTemplates();
  }
}, [project?.isApiProject]);
const [projectStatus, setProjectStatus] = useState(
  getDisplayStatus(project?.status)
);

   
    
    const [currentSupplierFormData, setCurrentSupplierFormData] = useState({ 
        supplierCode: '',
        supplierName: '',
        quota: 0,
        clickQuota: 0,
        cpi: 0,
        supplierProjectId: '',
        supplierUrl: '', 
        testLink: false,
        allowTraffic: true, 
        security: false,
        reAttempt: false,
        api: false
    });

    
    useEffect(() => {
        if (projectId) {
            loadInitialData(); 
            loadSuppliers(); 
        }
    }, [projectId]);

     
    const loadInitialData = async () => {
        setLoading(true);
        try {
            
            const clientsResult = await apiCall(clientAPI.getClients);
            if (clientsResult.success) {
                const newClientDataMap = {};
                clientsResult.data.data.forEach(client => {
                    newClientDataMap[client._id] = {
                        clientName: client.clientName,
                        clientCode: client.clientCode
                    };
                });
                setClientDataMap(newClientDataMap);
            } else {
                console.error('Failed to load client names for map:', clientsResult.error);
                toast.error('Failed to load client details.');
            }

            
            const projectResult = await apiCall(projectAPI.getProject, projectId);
            
            if (projectResult.success) {
                setProject(projectResult.data.data);
                setProjectStatus(projectResult.data.data.status || 'Active');
                setOpenForMapping(projectResult.data.data.openForMapping !== undefined ? projectResult.data.data.openForMapping : true);
            } else {
                console.error('Failed to load project:', projectResult.error);
                toast.error('Failed to load project: ' + (projectResult.error?.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error in loadInitialData:', error);
            toast.error('An error occurred while loading data: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const loadProject = async () => {
        if (!projectId) {
           
            setLoading(false);
            return;
        }

       
        setLoading(true);

        const result = await apiCall(projectAPI.getProject, projectId);
        if (result.success) {
           
            setProject(result.data.data);
            setProjectStatus(result.data.data.status || 'Active');
        } else {
            console.error('Failed to load project:', result.error);
        }
        setLoading(false);
    };

       useEffect(() => {
    const fetchRecentSessions = async () => {
      if (!project?._id) return;

      setLoadingSessions(true);
      setErrorSessions(null);
      try {
        const response = await projectAPI.getRecentSessions(project._id);
        if (response.data.success) { // Access response.data.success from axios response
          setRecentSessions(response.data.data); // Access response.data.data from axios response
        } else {
          setErrorSessions(response.data.message || 'Failed to fetch recent sessions');
        }
      } catch (err) {
        const errorInfo = handleAPIError(err);
        setErrorSessions(errorInfo.message); // Set the error message for display
        console.error("Error fetching recent sessions:", errorInfo); // Log the parsed error
      } finally {
        setLoadingSessions(false);
      }
    };

    fetchRecentSessions();
  }, [project?._id]); 
  useEffect(() => {
    // When template is removed, default to showing all templates
    if (project?.isApiProject && !project?.preScreenConfig?.enabled) {
      setShowAllTemplates(true);
    }
  }, [project?.preScreenConfig?.enabled]);
  // Add this in your ProjectReportTab component
const handleExportReport = async () => {
  try {
    const response = await fetch(`http://localhost:5001/api/projects/${projectId}/export-report`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) throw new Error('Export failed');
    
    // Create download link
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.projectCode}_Report.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    
  } catch (error) {
    console.error('Export error:', error);
    toast.error('Failed to export report');
  }
};

  // Helper to format date strings
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString(); // Or use a more specific format like 'YYYY-MM-DD HH:mm:ss'
  };

    const loadSuppliers = async () => {
        setLoadingSuppliers(true);
        try {
            const response = await fetch('http://localhost:5001/api/suppliers');
            const result = await response.json();
            
            if (result.success) {
                setSuppliers(result.data || []);
                
            } else {
               
                setSuppliers([]);
                toast.error('Failed to load suppliers for dropdown: ' + (result.error?.message || 'Unknown error'));
            }
        } catch (error) {
           
            setSuppliers([]);
            toast.error('Error loading suppliers: ' + error.message);
        }
        setLoadingSuppliers(false);
    };

    const handleUpdate = () => {
        loadProject();
    };

    const handleStatusUpdate = async () => {
      if (!projectId) return;
     
      const updateData = {
        ...project,
        status: projectStatus.toLowerCase()
      };
     
      const result = await apiCall(projectAPI.updateProject, projectId, updateData);
      if (result.success) {
        setProject(prev => ({ ...prev, status: projectStatus.toLowerCase() }));
        toast.success('Project status updated successfully!');
      } else {
        toast.error('Failed to update status: ' + (result.error?.message || 'Unknown error'));
      }
    };
    const handleRegenerateLinks = async () => {
        if (!projectId) return;

        const result = await apiCall(projectAPI.regenerateLinks, projectId);
        if (result.success) {
            loadProject();
            toast.success('Links regenerated successfully!');
        } else {
            toast.error('Failed to regenerate links: ' + (result.error?.message || 'Unknown error'));
        }
    };

    const handleEditProject = () => {
        
        if (!project || !projectId) {
            return;
        }

        if (project.projectType === 'single') {
            onNavigate('singleproject', projectId);
        } else if (project.projectType === 'group') {
            onNavigate('groupproject', projectId);
        } else {
            console.error('Unknown project type:', project.projectType);
            toast.error('Unknown project type. Cannot edit.');
        }
    };

       // Calculate allowed tabs based on project status
    const allowedTabs = useMemo(() => {
        const baseTabs = [
            { id: 'detail', label: 'Project Detail' },
            { id: 'survey', label: 'Survey Link' }
        ];
        
        // Only include these tabs if status is not RFQ
        if (projectStatus?.toLowerCase() !== 'rfq') {
            baseTabs.push(
                { id: 'supplier', label: 'Supplier Mapping' },
                { id: 'report', label: 'Project Report' }
            );
        }
        
        return baseTabs;
    }, [projectStatus]);

    // Reset active tab if current tab is not allowed
    useEffect(() => {
        if (!allowedTabs.some(tab => tab.id === activeTab)) {
            setActiveTab('detail');
        }
    }, [allowedTabs, activeTab]);

      const handleCloneProject = () => {
    toast.info('Are you sure you want to clone this project?', {
      action: {
        label: 'Yes, Clone',
        onClick: () => {
          // Prepare cloned data
          const clonedData = {
            ...project,
            projectName: `${project.projectName}`,
            status: 'active',
            metrics: {
              totalStarts: 0,
              completes: 0,
              terminates: 0,
              overQuota: 0,
              qualityTerm: 0,
              surveyClose: 0,
              dropOuts: 0,
              uniqueClicks: 0,
              todayClicks: 0,
              todayCompletes: 0,
              averageLOI: 0,
              totalLoiSum: 0,
              testStarts: 0,
              testCompletes: 0,
              testOverQuotas: 0,
              testQualityTerms: 0,
              testSurveyCloses: 0,
              testTerminates: 0,
              testDropOuts: 0,
            },
            suppliers: project.suppliers?.map(supplier => ({
              ...supplier,
              metrics: {
                totalStarts: 0,
                completes: 0,
                terminates: 0,
                overQuota: 0,
                qualityTerm: 0,
                dropOut: 0,
                reconciled: 0
              }
            })) || []
          };

          // Remove IDs and timestamps
          delete clonedData._id;
          delete clonedData.createdAt;
          delete clonedData.updatedAt;
          delete clonedData.__v;
          delete clonedData.projectCode;
          delete clonedData.country;   // <--- NEW: Clear country
          delete clonedData.language;

          // Navigate to create form with pre-filled data
          if (project.projectType === 'single') {
            onNavigate('singleproject', null, clonedData);
          } else if (project.projectType === 'group') {
            // Clone child projects too
            clonedData.childProjects = project.childProjects?.map(child => ({
              ...child,
              projectName: `${child.projectName}`,
              status: 'active',
              metrics: {
                totalStarts: 0,
                completes: 0,
                terminates: 0,
                overQuota: 0,
                qualityTerm: 0,
                surveyClose: 0,
                dropOuts: 0,
                uniqueClicks: 0,
                todayClicks: 0,
                todayCompletes: 0,
                averageLOI: 0,
                totalLoiSum: 0,
                testStarts: 0,
                testCompletes: 0,
                testOverQuotas: 0,
                testQualityTerms: 0,
                testSurveyCloses: 0,
                testTerminates: 0,
                testDropOuts: 0,
              }
            })) || [];
            
            onNavigate('groupproject', null, clonedData);
          }
        }
      },
      duration: 10000,
      cancel: {
        label: 'Cancel',
        onClick: () => toast.info('Project cloning cancelled.')
      }
    });
  };

        // Updated handleAddSupplier function
const handleAddSupplier = async (formData) => {
  if (!projectId) return;

  if (!formData.supplierId || formData.quota <= 0 || formData.cpi <= 0) {
    toast.error('Please select a supplier, and fill in quota and CPI (must be greater than 0)');
    return;
  }

  try {
    const response = await fetch(`http://localhost:5001/api/projects/${projectId}/suppliers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        supplierId: formData.supplierId, // Master supplier ID
        quota: formData.quota,
        clickQuota: formData.clickQuota,
        cpi: formData.cpi,
        supplierProjectId: formData.supplierProjectId,
        testLink: formData.testLink,
        allowTraffic: formData.allowTraffic,
        security: formData.security,
        reAttempt: formData.reAttempt,
        api: formData.api
      })
    });

    const result = await response.json();

    if (result.success) {
      loadInitialData();
      setShowAddSupplier(false);
      toast.success('Supplier added successfully!');
    } else {
      toast.error('Failed to add supplier: ' + (result.error?.message || result.error || 'Unknown error'));
    }
  } catch (error) {
    console.error('Error adding supplier:', error);
    toast.error('Failed to add supplier: ' + error.message);
  }
};
    
    const handleUpdateSupplier = async (formData) => { 
        if (!projectId || !supplierToEdit) return;

        if (!formData.supplierName || formData.quota <= 0 || formData.cpi <= 0) {
            toast.error('Please fill in supplier name, quota, and CPI (must be greater than 0)');
            return;
        }

        const updatedSuppliers = project.suppliers.map(sup => 
            sup._id === supplierToEdit._id ? { ...formData, _id: sup._id } : sup
        );

        try {
            const result = await apiCall(projectAPI.updateProject, projectId, {
                suppliers: updatedSuppliers 
            });

            if (result.success) {
                loadInitialData(); 
                setShowEditSupplierForm(false); 
                setSupplierToEdit(null); 
                toast.success('Supplier updated successfully!');
            } else {
                toast.error('Failed to update supplier: ' + (result.error?.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error updating supplier:', error);
            toast.error('Error updating supplier: ' + error.message);
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success('Link copied to clipboard!');
    };

        
    const getStatusDotColorClass = (status) => {
        switch (status.toLowerCase()) {
          case 'active':
            return 'bg-green-500';
          case 'inactive':
            return 'bg-yellow-500';
          case 'rfq':
            return 'bg-sky-500';
          case 'closed':
            return 'bg-red-500';
          case 'invoiced':
            return 'bg-purple-500';
          case 'tracker':
            return 'bg-gray-500';
          default:
            return 'bg-black'; 
        }
      };
    
      
      const getStatusTextColorClass = (status) => {
        switch (status.toLowerCase()) {
          case 'active':
            return 'text-green-800';
          case 'inactive':
            return 'text-yellow-800';
          case 'rfq':
            return 'text-sky-800';
          case 'closed':
            return 'text-red-800';
          case 'invoiced':
            return 'text-purple-800';
          case 'tracker':
            return 'text-gray-800';
          default:
            return 'text-black'; 
        }
      };

      
    const handleToggleSupplierProperty = async (supplierIndex, propertyKey, currentValue) => {
        const supplierToUpdate = project.suppliers[supplierIndex];
        const newPropertyValue = !currentValue; 

        toast.info(`Do you really want to change '${propertyKey}' to '${String(newPropertyValue)}' for supplier '${supplierToUpdate.supplierName}'?`, {
            action: {
                label: 'Confirm',
                onClick: async () => {
                    const updatedSuppliers = [...project.suppliers];
                    updatedSuppliers[supplierIndex] = {
                        ...supplierToUpdate,
                        [propertyKey]: newPropertyValue
                    };

                    try {
                        const result = await apiCall(projectAPI.updateProject, projectId, {
                            suppliers: updatedSuppliers 
                        });

                        if (result.success) {
                            setProject(prev => ({ ...prev, suppliers: updatedSuppliers })); 
                            toast.success(`Supplier '${propertyKey}' updated successfully!`);
                        } else {
                            toast.error(`Failed to update '${propertyKey}': ` + (result.error?.message || 'Unknown error'));
                            loadInitialData(); 
                        }
                    } catch (error) {
                        console.error('Error updating supplier property:', error);
                        toast.error(`Error updating '${propertyKey}': ` + error.message);
                        loadInitialData();
                    }
                },
            },
            duration: 5000,
            cancel: {
                label: 'Cancel',
                onClick: () => toast.info('Change cancelled.'),
            }
        });
    };

    
const SupplierForm = ({ initialData, onSubmit, onCancel, formTitle, submitButtonText, availableSuppliers }) => {

  const [selectedSupplier, setSelectedSupplier] = useState(
    initialData.supplierId
      ? availableSuppliers.find(s => s._id === initialData.supplierId) || null
      : null
  );

  const [redirectType, setRedirectType] = useState(
    initialData.redirectType || 'static' // Initialize redirectType from initialData
  );

  const [formData, setFormData] = useState({
    ...initialData,
    // Ensure dynamicRedirects is always an object, even if initialData doesn't have it
    dynamicRedirects: {
      completeUrl: initialData.dynamicRedirects?.completeUrl || '',
      terminateUrl: initialData.dynamicRedirects?.terminateUrl || '',
      overQuotaUrl: initialData.dynamicRedirects?.overQuotaUrl || '',
      qualityTermUrl: initialData.dynamicRedirects?.qualityTermUrl || '',
      surveyCloseUrl: initialData.dynamicRedirects?.surveyCloseUrl || '',
      // If initialData.dynamicRedirects exists, it will overwrite the defaults above
      // ... (initialData.dynamicRedirects || {}) // This was correct, but better to explicitly set keys
    },
    // Initialize other fields from initialData or defaults
    quota: initialData.quota || 0,
    clickQuota: initialData.clickQuota || 0,
    cpi: initialData.cpi || 0,
    supplierProjectId: initialData.supplierProjectId || '',
    supplierUrl: initialData.supplierUrl || '',
    testLink: initialData.testLink !== undefined ? initialData.testLink : false,
    allowTraffic: initialData.allowTraffic !== undefined ? initialData.allowTraffic : true,
    security: initialData.security !== undefined ? initialData.security : false,
    reAttempt: initialData.reAttempt !== undefined ? initialData.reAttempt : false,
    api: initialData.api !== undefined ? initialData.api : false,
    status: initialData.status || 'active',
  });

  useEffect(() => {
    if (initialData.supplierId) {
      const currentSupplier = availableSuppliers.find(s => s._id === initialData.supplierId);
      if (currentSupplier) {
        setSelectedSupplier(currentSupplier);
        setFormData(prev => ({
          ...prev,
          supplierCode: currentSupplier.supplierCode || '',
          supplierName: currentSupplier.supplierName || '',
          cpi: initialData.cpi || currentSupplier.b2cCpi || currentSupplier.b2bCpi || currentSupplier.healthcareCpi || 0,
          // Ensure dynamicRedirects are properly initialized for editing existing entries
          dynamicRedirects: {
            completeUrl: initialData.dynamicRedirects?.completeUrl || '',
            terminateUrl: initialData.dynamicRedirects?.terminateUrl || '',
            overQuotaUrl: initialData.dynamicRedirects?.overQuotaUrl || '',
            qualityTermUrl: initialData.dynamicRedirects?.qualityTermUrl || '',
            surveyCloseUrl: initialData.dynamicRedirects?.surveyCloseUrl || '',
          },
          // Make sure redirectType is set based on initialData
          redirectType: initialData.redirectType || 'static',
        }));
        // Also set the local redirectType state
        setRedirectType(initialData.redirectType || 'static');
      }
    }
  }, [initialData, availableSuppliers]);

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.startsWith('dynamic')) {
      // Correctly extract the key and ensure it's camelCase for the state object
      const keyMap = {
        dynamicCompleteUrl: 'completeUrl',
        dynamicTerminateUrl: 'terminateUrl',
        dynamicOverQuotaUrl: 'overQuotaUrl',
        dynamicQualityTermUrl: 'qualityTermUrl',
        dynamicSurveyCloseUrl: 'surveyCloseUrl',
      };
      const nestedKey = keyMap[name]; // Map input name to state key

      setFormData(prev => ({
        ...prev,
        dynamicRedirects: {
          ...prev.dynamicRedirects,
          [nestedKey]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSelectSupplier = (e) => {
    const selectedId = e.target.value;
    const selectedSupplier = availableSuppliers.find(s => s._id === selectedId);

    if (selectedSupplier) {
      setSelectedSupplier(selectedSupplier);
      setFormData(prev => ({
        ...prev,
        supplierId: selectedSupplier._id,
        supplierCode: selectedSupplier.supplierCode || '',
        supplierName: selectedSupplier.supplierName || '',
        // When a new supplier is selected, update CPI based on their defaults
        cpi: selectedSupplier.b2cCpi || selectedSupplier.b2bCpi || selectedSupplier.healthcareCpi || 0,
        // Reset dynamicRedirects if a new supplier is selected (optional, depends on UX)
        // If you want to keep previously entered dynamic redirects, remove this
        dynamicRedirects: {
          completeUrl: '',
          terminateUrl: '',
          overQuotaUrl: '',
          qualityTermUrl: '',
          surveyCloseUrl: '',
        },
        redirectType: 'static' // Default to static when a new supplier is chosen
      }));
      setRedirectType('static'); // Also update the redirectType state
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    const payload = {
      ...formData,
      redirectType, // Always send the redirectType from state
    };

    if (redirectType === 'dynamic') {
      // Ensure dynamicRedirects is sent as an object, even if URLs are empty
      payload.dynamicRedirects = {
        completeUrl: formData.dynamicRedirects.completeUrl || '',
        terminateUrl: formData.dynamicRedirects.terminateUrl || '',
        overQuotaUrl: formData.dynamicRedirects.overQuotaUrl || '',
        qualityTermUrl: formData.dynamicRedirects.qualityTermUrl || '',
        surveyCloseUrl: formData.dynamicRedirects.surveyCloseUrl || '',
      };
      // For dynamic, explicitly nullify the "static" URL fields
      payload.completeUrl = null;
      payload.terminateUrl = null;
      payload.overQuotaUrl = null;
      payload.qualityTermUrl = null;
      payload.surveyCloseUrl = null;
    } else {
      // If redirectType is static, explicitly set dynamicRedirects to null
      payload.dynamicRedirects = null;
      // Send the master supplier's static URLs when redirectType is static
      if (selectedSupplier) {
        payload.completeUrl = selectedSupplier.completeUrl || '';
        payload.terminateUrl = selectedSupplier.terminateUrl || '';
        payload.overQuotaUrl = selectedSupplier.overQuotaUrl || '';
        payload.qualityTermUrl = selectedSupplier.qualityTermUrl || '';
        payload.surveyCloseUrl = selectedSupplier.surveyCloseUrl || '';
      } else {
        // Fallback for new supplier mapping or if selectedSupplier somehow isn't set
        payload.completeUrl = '';
        payload.terminateUrl = '';
        payload.overQuotaUrl = '';
        payload.qualityTermUrl = '';
        payload.surveyCloseUrl = '';
      }
    }

    onSubmit(payload);
  };

  return (
    <div className="mt-6 p-6 border border-gray-300 rounded-lg bg-gray-50">
      <h4 className="text-lg font-semibold mb-4 text-gray-900">{formTitle}</h4>
      <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Select Supplier*</label>
          <select
            name="supplierId"
            value={formData.supplierId || ''}
            onChange={handleSelectSupplier}
            className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
            required
          >
            <option value="">-- Select a Supplier --</option>
            {availableSuppliers.map(s => (
              <option key={s._id} value={s._id}>
                {s.supplierName} ({s.supplierCode})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Supplier Name*</label>
          <input
            type="text"
            name="supplierName"
            value={formData.supplierName || ''}
            onChange={handleFormChange}
            className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Supplier Code</label>
          <input
            type="text"
            name="supplierCode"
            value={formData.supplierCode || ''}
            onChange={handleFormChange}
            className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Supplier Project ID</label>
          <input
            type="text"
            name="supplierProjectId"
            value={formData.supplierProjectId || ''}
            onChange={handleFormChange}
            className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
            placeholder="Enter Supplier ID"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Quota*</label>
          <input
            type="number"
            name="quota"
            value={formData.quota}
            onChange={handleFormChange}
            className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
            min="0"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Click Quota*</label>
          <input
            type="number"
            name="clickQuota"
            value={formData.clickQuota}
            onChange={handleFormChange}
            className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
            min="0"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">CPI*</label>
          <input
            type="number"
            step="0.01"
            name="cpi"
            value={formData.cpi}
            onChange={handleFormChange}
            className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
            min="0.01"
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-black mb-2">Redirect Type</label>
          <div className="flex flex-col sm:flex-row gap-4">
            <label className="flex items-center gap-3 cursor-pointer text-black hover:text-blue-600 transition">
              <input
                type="radio"
                name="redirectType"
                value="static"
                checked={redirectType === 'static'}
                onChange={() => setRedirectType('static')}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <span className="text-base font-medium">Static (Use Supplier Defaults)</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer text-black hover:text-blue-600 transition">
              <input
                type="radio"
                name="redirectType"
                value="dynamic"
                checked={redirectType === 'dynamic'}
                onChange={() => setRedirectType('dynamic')}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <span className="text-base font-medium">Dynamic (Project-Specific)</span>
            </label>
          </div>
        </div>

        {redirectType === 'dynamic' && (
          <div className="md:col-span-2 mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <h4 className="font-medium text-yellow-800 mb-3">Configure Dynamic Redirect URLs</h4>
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-sm font-medium text-yellow-700 mb-1">Complete URL</label>
                <input
                  type="text"
                  name="dynamicCompleteUrl"
                  value={formData.dynamicRedirects.completeUrl || ''}
                  onChange={handleFormChange}
                  className="w-full p-2 border border-gray-300 rounded text-gray-900"
                  placeholder="Enter Complete URL"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-700 mb-1">Terminate URL</label>
                <input
                  type="text"
                  name="dynamicTerminateUrl"
                  value={formData.dynamicRedirects.terminateUrl || ''}
                  onChange={handleFormChange}
                  className="w-full p-2 border border-gray-300 rounded text-gray-900"
                  placeholder="Enter Terminate URL"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-700 mb-1">Over Quota URL</label>
                <input
                  type="text"
                  name="dynamicOverQuotaUrl"
                  value={formData.dynamicRedirects.overQuotaUrl || ''}
                  onChange={handleFormChange}
                  className="w-full p-2 border border-gray-300 rounded text-gray-900"
                  placeholder="Enter Over Quota URL"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-700 mb-1">Quality Term URL</label>
                <input
                  type="text"
                  name="dynamicQualityTermUrl"
                  value={formData.dynamicRedirects.qualityTermUrl || ''}
                  onChange={handleFormChange}
                  className="w-full p-2 border border-gray-300 rounded text-gray-900"
                  placeholder="Enter Quality Term URL"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-700 mb-1">Survey Close URL</label>
                <input
                  type="text"
                  name="dynamicSurveyCloseUrl"
                  value={formData.dynamicRedirects.surveyCloseUrl || ''}
                  onChange={handleFormChange}
                  className="w-full p-2 border border-gray-300 rounded text-gray-900"
                  placeholder="Enter Survey Close URL"
                />
              </div>
            </div>
          </div>
        )}

        {/* Redirect URL Preview Section */}
        {selectedSupplier && redirectType === 'static' && ( // Only show static URLs if redirectType is static
          <div className="md:col-span-2 mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-800 mb-2">Supplier Default Redirect URLs</h4>
            <div className="grid grid-cols-1 gap-2 text-sm">
              <div className="flex items-center">
                <span className="w-32 font-medium text-blue-700">Complete:</span>
                <span className="flex-1 truncate text-blue-900">
                  {selectedSupplier.completeUrl || 'Not configured'}
                </span>
              </div>
              <div className="flex items-center">
                <span className="w-32 font-medium text-blue-700">Terminate:</span>
                <span className="flex-1 truncate text-blue-900">
                  {selectedSupplier.terminateUrl || 'Not configured'}
                </span>
              </div>
              <div className="flex items-center">
                <span className="w-32 font-medium text-blue-700">Over Quota:</span>
                <span className="flex-1 truncate text-blue-900">
                  {selectedSupplier.overQuotaUrl || 'Not configured'}
                </span>
              </div>
              <div className="flex items-center">
                <span className="w-32 font-medium text-blue-700">Quality Term:</span>
                <span className="flex-1 truncate text-blue-900">
                  {selectedSupplier.qualityTermUrl || 'Not configured'}
                </span>
              </div>
              <div className="flex items-center">
                <span className="w-32 font-medium text-blue-700">Survey Close:</span>
                <span className="flex-1 truncate text-blue-900">
                  {selectedSupplier.surveyCloseUrl || 'Not configured'}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="md:col-span-2 flex items-center mt-2 space-x-4">
          <div className="flex items-center">
            <input
              type="checkbox"
              name="testLink"
              checked={formData.testLink}
              onChange={handleFormChange}
              className="form-checkbox"
              // You need to define `colors` array or use direct color values
              style={{ accentColor: 'blue' }} // Example: use a specific color
            />
            <label className="ml-2 text-sm text-gray-700">Test Link</label>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="allowTraffic"
              checked={formData.allowTraffic}
              onChange={handleFormChange}
              className="form-checkbox"
              style={{ accentColor: 'green' }} // Example: use a specific color
            />
            <label className="ml-2 text-sm text-gray-700">Allow Traffic</label>
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Supplier URL</label>
          <input
            type="text"
            name="supplierUrl"
            value={formData.supplierUrl || ''}
            onChange={handleFormChange}
            className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
            placeholder="Auto-generated or enter custom URL"
          />
        </div>

        {/* Add more fields if necessary, like status */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Status</label>
          <select
            name="status"
            value={formData.status || ''}
            onChange={handleFormChange}
            className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
          >
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="closed">Closed</option>
          </select>
        </div>

      </form>

      <div className="flex justify-end gap-3 mt-6">
        <button
          type="submit"
          onClick={handleFormSubmit}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          // Disable button if required fields are not met or CPI/Quota are invalid
          disabled={!formData.supplierId || formData.quota <= 0 || formData.cpi <= 0}
        >
          {submitButtonText}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

    

   const SupplierRedirectsModal = ({ supplier, onClose, allSuppliers }) => {
  if (!supplier) return null;

  
  const fullSupplier = allSuppliers.find(s => s.supplierCode === supplier.supplierCode);

  
  const completeLink = fullSupplier?.completeUrl || `https://example.com/complete?status=complete&pid=${projectId}&sid=${supplier.supplierProjectId || 'N/A'}&uid=[UNIQUE_USER_ID]`;
  const terminateLink = fullSupplier?.terminateUrl || `https://example.com/terminate?status=terminate&pid=${projectId}&sid=${supplier.supplierProjectId || 'N/A'}&uid=[UNIQUE_USER_ID]`;
  const overQuotaLink = fullSupplier?.overQuotaUrl || `https://example.com/overquota?status=overquota&pid=${projectId}&sid=${supplier.supplierProjectId || 'N/A'}&uid=[UNIQUE_USER_ID]`;
  const qualityTermLink = fullSupplier?.qualityTermUrl || `https://example.com/qualityterm?status=qualityterm&pid=${projectId}&sid=${supplier.supplierProjectId || 'N/A'}&uid=[UNIQUE_USER_ID]`;

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white p-8 rounded-lg shadow-xl max-w-2xl w-full">
                    <h3 className="text-xl font-semibold mb-6 text-gray-900">
                        Redirect Links for {supplier.supplierName} ({supplier.supplierCode})
                    </h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-700">Complete:</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    readOnly
                                    value={completeLink}
                                    className="flex-1 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-900"
                                />
                                <button
                                    onClick={() => copyToClipboard(completeLink)}
                                    className="p-2 rounded hover:bg-gray-200"
                                    title="Copy Link"
                                >
                                    <Copy size={16} />
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-700">Terminate:</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    readOnly
                                    value={terminateLink}
                                    className="flex-1 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-900"
                                />
                                <button
                                    onClick={() => copyToClipboard(terminateLink)}
                                    className="p-2 rounded hover:bg-gray-200"
                                    title="Copy Link"
                                >
                                    <Copy size={16} />
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-700">Over Quota:</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    readOnly
                                    value={overQuotaLink}
                                    className="flex-1 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-900"
                                />
                                <button
                                    onClick={() => copyToClipboard(overQuotaLink)}
                                    className="p-2 rounded hover:bg-gray-200"
                                    title="Copy Link"
                                >
                                    <Copy size={16} />
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-700">Quality Term:</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    readOnly
                                    value={qualityTermLink}
                                    className="flex-1 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-900"
                                />
                                <button
                                    onClick={() => copyToClipboard(qualityTermLink)}
                                    className="p-2 rounded hover:bg-gray-200"
                                    title="Copy Link"
                                >
                                    <Copy size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end mt-6">
                        <button
                            onClick={onClose}
                            className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const formatFilterLabel = (key) => {
    const labelMap = {
    preScreen: "Pre-Screen",
    exclude: "Exclude",
    tSign: "T-Sign",
    geoLocation: "Geo Location",
    captcha: "Captcha",
    reInvite: "Re-Invite",
    uniqueIP: "Unique IP",
    pii: "PII",
    reRoute: "Re-Route",
    speeder: "Speeder",
    centryLOI: 'Centry LOI',
    dynamicThanksUrl: "Dynamic Thanks URL"
    };
  
    return labelMap[key] || key.replace(/([A-Z])/g, ' $1');
    };

    if (!projectId) {
        return (
            <div className="text-center py-12">
                <div className="text-gray-900 text-lg">No project ID provided</div>
                <button
                    onClick={() => onNavigate('project-list')}
                    className="mt-4 hover:opacity-80 transition text-blue-600"
                >
                    ← Back to Projects
                </button>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div 
                    className="animate-spin rounded-full h-12 w-12 border-b-2"
                    style={{ borderColor: colors[0] }}
                ></div>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="text-center py-12">
                <div className="text-gray-900 text-lg">Project not found</div>
                <button
                    onClick={() => onNavigate('project-list')}
                    className="mt-4 hover:opacity-80 transition text-blue-600"
                >
                    ← Back to Projects
                </button>
            </div>
        );
    }

    const clientDisplayInfo = clientDataMap[project.clientId?._id || project.client] || {
        clientName: project.clientId?.clientName || 'N/A',
        clientCode: project.clientId?.clientCode || 'N/A'
    };

    const ProjectDetailTab = () => (
        <div className="max-w-6xl mx-auto bg-white shadow-lg rounded-xl p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Column */}
                <div className="space-y-4">
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Project Code</span>
                        <span className="text-gray-900">: {project.projectCode}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Project Name</span>
                        <span className="text-gray-900">: {project.projectName}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Project Category</span>
                        <span className="text-gray-900">: {project.projectCategory || 'N/A'}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">LOI (Min)</span>
                        <span className="text-gray-900">: {project.loi || project.LOI}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">IR (%)</span>
                        <span className="text-gray-900">: {project.ir || project.IR}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Start Date</span>
                        <span className="text-gray-900">: {new Date(project.startDate).toLocaleDateString('en-GB')}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">End Date</span>
                        <span className="text-gray-900">: {new Date(project.endDate).toLocaleDateString('en-GB')}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Currency</span>
                        <span className="text-gray-900">: {project.currency}</span>
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Client Code</span>
                        <span className="text-gray-900">: {clientDisplayInfo.clientCode}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Client Name</span>
                        <span className="text-gray-900">: {clientDisplayInfo.clientName}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Country</span>
                        <span className="text-gray-900">: {project.country}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Language</span>
                        <span className="text-gray-900">: {project.language || 'English'}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Sample Size</span>
                        <span className="text-gray-900">: {project.sampleSize}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Click Quota</span>
                        <span className="text-gray-900">: {project.clickQuota || 0}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Project CPI</span>
                        <span className="text-gray-900">: {project.projectCPI}</span>
                    </div>
                    <div className="flex">
                        <span className="w-40 text-sm font-medium text-gray-900">Supplier CPI</span>
                        <span className="text-gray-900">: {project.supplierCPI || '0.00'}</span>
                    </div>
                </div>
            </div>

            {/* Description */}
            <div className="mt-8">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Project Description</h3>
                <div className="bg-gray-50 p-4 rounded-lg text-gray-900">
                    {project.description || 'No description available'}
                </div>
            </div>

            {/* Project Filters */}
            <div className="mt-8">
                <h3 className="text-lg font-semibold border-b pb-2 mb-4 text-gray-900">Project Filter</h3>
                // Replace the existing filter mapping code with this:
<div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
  {[
    'preScreen', 'exclude', 'tSign', 'geoLocation', 'captcha', 'reInvite', 
    'uniqueIP', 'pii', 'reRoute', 'speeder', 'centryLOI', 'dynamicThanksUrl'
  ].map(key => {
    // Skip uniqueIPCount as before
    if (key === 'uniqueIPCount') return null;
    
    const value = project.filters?.[key] || false;
    
    return (
      <div key={key} className="flex items-center space-x-2">
        <input 
          type="checkbox" 
          checked={value} 
          onChange={(e) => {
            const updatedProject = {
              ...project,
              filters: {
                ...project.filters,
                [key]: e.target.checked
              }
            };
            setProject(updatedProject);
            
            apiCall(projectAPI.updateProject, projectId, {
              filters: updatedProject.filters
            });
            if (result.success) {
              toast.success(`Filter "${formatFilterLabel(key)}" updated successfully!`);
            } else {
              toast.error(`Failed to update filter "${formatFilterLabel(key)}": ` + (result.error?.message || 'Unknown error'));
              setProject(project);
            }
          }}
          className="form-checkbox transition"
          style={{ accentColor: colors[0] }}
        />
        <span className="text-sm capitalize text-gray-900">
          {formatFilterLabel(key)}
        </span>
        {key === 'uniqueIP' && value && (
          <input
            type="number"
            value={project.filters?.uniqueIPCount || 1}
            min={1}
            max={10}
            onChange={(e) => {
              const updatedProject = {
                ...project,
                filters: {
                  ...project.filters,
                  uniqueIPCount: parseInt(e.target.value) || 1
                }
              };
              setProject(updatedProject);
              
              apiCall(projectAPI.updateProject, projectId, {
                filters: updatedProject.filters
              });
              if (!result.success) {
                toast.error(`Failed to update unique IP count: ` + (result.error?.message || 'Unknown error'));
                setProject(project);
              }
            }}
            className="w-14 px-2 py-1 border border-gray-300 rounded-md bg-gray-100 text-gray-900"
          />
        )}
      </div>
    );
  })}
</div>
            </div>

            {/* Device Filters */}
            <div className="mt-8">
                <h3 className="text-lg font-semibold border-b pb-2 mb-4 text-gray-900">Device Filter</h3>
                <div className="flex gap-6 text-sm">
                    {Object.entries(project.deviceFilter || {}).map(([key, value]) => (
                        <label key={key} className="flex items-center space-x-2">
                            <input 
                                type="checkbox" 
                                checked={value} 
                                onChange={(e) => {
                                    const updatedProject = {
                                        ...project,
                                        deviceFilter: {
                                            ...project.deviceFilter,
                                            [key]: e.target.checked
                                        }
                                    };
                                    setProject(updatedProject);
                                    
                                    apiCall(projectAPI.updateProject, projectId, {
                                        deviceFilter: updatedProject.deviceFilter
                                    });
                                    if (result.success) {
                                        toast.success(`Device filter "${key}" updated successfully!`);
                                    } else {
                                        toast.error(`Failed to update device filter "${key}": ` + (result.error?.message || 'Unknown error'));
                                        
                                        setProject(project);
                                    }
                                }}
                                className="form-checkbox transition"
                                style={{ accentColor: colors[1] }}
                            />
                            <span className="text-sm capitalize text-gray-900">{key} Study</span>
                        </label>
                    ))}
                </div>
            </div>
            // Add after the existing project details grid (around line 850)
{/* Enhanced Project Metrics Section */}
<div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold border-b pb-2 mb-4 text-gray-900">Project Field Data</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Field IR (%):</span>
                    <span className="font-medium text-gray-900">
                      {project?.metrics?.totalStarts > 0 ? 
                        (((project.metrics.completes || 0) + (project.metrics.overQuota || 0)) / project.metrics.totalStarts * 100).toFixed(2) : 
                        '0.00'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Average LOI:</span> {/* Changed from Median LOI to Average LOI */}
                    <span className="font-medium text-gray-900">
                      {project.metrics?.averageLOI !== undefined && project.metrics.averageLOI !== null ? 
                         project.metrics.averageLOI.toFixed(2) : // Use averageLOI if available
                         (project.loi || project.LOI || '0.00')} {/* Fallback to target LOI */}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Complete:</span>
                    <span className="font-medium text-gray-900">
                      {project.metrics?.lastCompleteDate ? 
                        new Date(project.metrics.lastCompleteDate).toLocaleDateString('en-GB') : // Formatted to 'en-GB'
                        'No completes yet'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Remaining Sample:</span>
                    <span className="font-medium text-gray-900">
                      {Math.max(0, (project?.sampleSize || 0) - (project?.metrics?.completes || 0))}
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold border-b pb-2 mb-4 text-gray-900">Traffic Data</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Client Click:</span>
                    <span className="font-medium text-gray-900">{project.metrics?.uniqueClicks || 0}</span>
                  </div>
                  {/* <div className="flex justify-between">
                    <span className="text-gray-600">Average LOI:</span>
                    <span className="font-medium text-gray-900">
                      {project.metrics?.averageLOI !== undefined && project.metrics.averageLOI !== null ? 
                         project.metrics.averageLOI.toFixed(2) : // Use averageLOI if available
                         (project.loi || project.LOI || '0.00')} 
                    </span>
                  </div> */}
                </div>
              </div>
            </div>

{/* Supplier Mapped Table */}
<div className="mt-8">
  <h3 className="text-lg font-semibold border-b pb-2 mb-4 text-gray-900">Supplier Mapped</h3>
  <div className="overflow-x-auto">
    <table className="w-full text-sm border border-gray-200">
      <thead className="bg-gray-800 text-white">
        <tr>
          <th className="px-3 py-2 text-left border-r">S.No.</th>
          <th className="px-3 py-2 text-left border-r">SupplierCode</th>
          <th className="px-3 py-2 text-left border-r">SupplierName</th>
          <th className="px-3 py-2 text-center border-r">Total</th>
          <th className="px-3 py-2 text-center border-r">Complete</th>
          <th className="px-3 py-2 text-center border-r">Terminate</th>
          <th className="px-3 py-2 text-center border-r">OverQuota</th>
          <th className="px-3 py-2 text-center border-r">DropOut</th>
          <th className="px-3 py-2 text-center border-r">QualityTerm</th>
          <th className="px-3 py-2 text-center">Reconciled</th>
        </tr>
      </thead>
      <tbody>
        {project.suppliers?.map((supplier, index) => (
          <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
            <td className="px-3 py-2 border-r text-black">{index + 1}</td>
            <td className="px-3 py-2 border-r font-medium text-black">{supplier.supplierCode}</td>
            <td className="px-3 py-2 border-r text-black">{supplier.supplierName}</td>
            <td className="px-3 py-2 border-r text-center text-black">{supplier.metrics?.totalStarts || 0}</td>
            <td className="px-3 py-2 border-r text-center text-black">{supplier.metrics?.completes || 0}</td>
            <td className="px-3 py-2 border-r text-center text-black">{supplier.metrics?.terminates || 0}</td>
            <td className="px-3 py-2 border-r text-center text-black">{supplier.metrics?.overQuota || 0}</td>
            <td className="px-3 py-2 border-r text-center text-black">{supplier.metrics?.dropOut || 0}</td>
            <td className="px-3 py-2 border-r text-center text-black">{supplier.metrics?.qualityTerm || 0}</td>
            <td className="px-3 py-2 text-center text-black">{supplier.metrics?.reconciled || 0}</td>
          </tr>
        ))}
        {project.suppliers?.length > 0 && (
          <tr className="bg-gray-800 text-white font-semibold">
            <td className="px-3 py-2 border-r" colSpan="3">Total</td>
            <td className="px-3 py-2 border-r text-center">
              {project.suppliers.reduce((sum, s) => sum + (s.metrics?.totalStarts || 0), 0)}
            </td>
            <td className="px-3 py-2 border-r text-center">
              {project.suppliers.reduce((sum, s) => sum + (s.metrics?.completes || 0), 0)}
            </td>
            <td className="px-3 py-2 border-r text-center">
              {project.suppliers.reduce((sum, s) => sum + (s.metrics?.terminates || 0), 0)}
            </td>
            <td className="px-3 py-2 border-r text-center">
              {project.suppliers.reduce((sum, s) => sum + (s.metrics?.overQuota || 0), 0)}
            </td>
            <td className="px-3 py-2 border-r text-center">
              {project.suppliers.reduce((sum, s) => sum + (s.metrics?.dropOut || 0), 0)}
            </td>
            <td className="px-3 py-2 border-r text-center">
              {project.suppliers.reduce((sum, s) => sum + (s.metrics?.qualityTerm || 0), 0)}
            </td>
            <td className="px-3 py-2 text-center">
              {project.suppliers.reduce((sum, s) => sum + (s.metrics?.reconciled || 0), 0)}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
</div>
            {/* Notes */}
            <div className="mt-8">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Notes</h3>
                <div className="bg-gray-50 p-4 rounded-lg text-gray-900">
                    {project.notes || 'No notes available'}
                </div>
            </div>
        </div>
    );

    const SurveyLinkTab = () => {
        const [surveyLinks, setSurveyLinks] = useState({
        liveLink: project.surveyLinks?.liveLink || '',
        testLink: project.surveyLinks?.testLink || ''
    });

    const LIVE_SURVEY_PLACEHOLDER = "https://localhost:5001/TestSurvey/Index?zid=[identifier]";
    const TEST_SURVEY_PLACEHOLDER = "https://localhost:5001/TestSurvey/Index?zid=[identifier]";
    useEffect(() => {
      if (project.isApiProject && project.tolunaConfig && !surveyLinks.liveLink) {
        const projectZid = `${project._id}_${project.tolunaConfig.quotaId}`;
        
        // Check if prescreen is enabled
        const baseUrl = project.preScreenConfig?.enabled 
          ? `http://localhost:5001/prescreen/${project._id}/[identifier]`
          : `http://localhost:5001/api/toluna/survey/start?pid=${project._id}&zid=[identifier]`;
        
        const liveUrl = baseUrl;
        const testUrl = `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}test=true`;
        
        setSurveyLinks({
          liveLink: liveUrl,
          testLink: testUrl
        });
      }
    }, [project]);
    // useEffect(() => {
    //     setSurveyLinks({
    //         liveLink: project.surveyLinks?.liveLink || '',
    //         testLink: project.surveyLinks?.testLink || ''
    //     });
    // }, [project.surveyLinks]);

    const getProjectSupplierCodeForTest = () => {
        if (project && project.suppliers && project.suppliers.length > 0 && project.suppliers[0].supplierCode) {
            return project.suppliers[0].supplierCode;
        }
        return 'TEST_SUPPLIER_CODE_FALLBACK'; 
    };

    const handleTestSurveyClick = () => {
        if (!project || !project._id) {
            toast.error("Cannot test survey: Project ID not found. Please save the project first.");
            return;
        }
        
        const actualSupplierCode = getProjectSupplierCodeForTest();
        // The backend `survey.js` will now generate a ZID if it's missing in test mode.
        // We do not need to generate a `sampleUserId` (uid) here, as it's been removed from the backend.
        
        // MODIFIED URL: Removed `uid` parameter entirely from frontend generated URL
        const yourBackendSurveyStartUrl = 
            `http://localhost:5001/survey?pid=${project._id}&sid=${actualSupplierCode}&test=true`;
        
        window.open(yourBackendSurveyStartUrl, '_blank');
    };
    const generateSurveyUrl = () => {
      if (project.tolunaConfig?.quotaID) {
        // Use your external service to create member and invite
        return `http://localhost:3000/survey/access?Zid=GENERATED_ID_FROM_TOLUNA`;
      }
      return 'No Toluna configuration found';
    };
    const generateRedirectUrl = (transactionCode, currentProjectId, withSampleUser = false) => {
        let baseUrl = `http://localhost:5001/Campaign?transaction_end=${transactionCode}&pid=${currentProjectId}`;
        if (withSampleUser) {
            // For preview, we still use [identifier] as a placeholder for frontend display
            baseUrl += `&zid=[identifier]&preview=true`; 
        } else {
            baseUrl += `&zid=[identifier]`;
        }
        return baseUrl;
    };

    const handleSurveyLinkUpdate = async () => {
        const result = await apiCall(projectAPI.updateProject, projectId, {
            surveyLinks: {
                ...project.surveyLinks,
                liveLink: surveyLinks.liveLink,
                testLink: surveyLinks.testLink
            }
        });

        if (result.success) {
            toast.success('Survey links updated successfully!');
            loadProject();
        } else {
            toast.error('Failed to update survey links: ' + (result.error?.message || 'Unknown error'));
        }
    };

    const copyToClipboard = (text) => {
        const el = document.createElement('textarea');
        el.value = text;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        toast.success('Link copied to clipboard!');
    };

    return (
        <div className="max-w-6xl mx-auto bg-white shadow-lg rounded-xl p-8">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">Project Link Type*</h3>
                    <div className="flex items-center gap-4 mt-2">
                        <label className="flex items-center gap-2">
                            <input
                                type="radio"
                                name="linkType"
                                value="single"
                                checked={true}
                                disabled
                                style={{ accentColor: colors[0] }}
                            />
                            <span className="text-gray-900">Single Link</span>
                        </label>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={project.surveyLinks?.variableMapping}
                            disabled
                            style={{ accentColor: colors[1] }}
                        />
                        <span className="text-gray-900">Variable Mapping</span>
                    </label>
                    <button
                        onClick={handleTestSurveyClick} 
                        className="text-white px-4 py-2 rounded hover:opacity-90 transition"
                        style={{ backgroundColor: colors[2] }}
                    >
                        Test Survey
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-2 text-gray-900">Live Survey URL* :</label>
                    <div className="flex items-center gap-2">
                        <input
                            type="url"
                            value={surveyLinks.liveLink}
                            onChange={(e) => setSurveyLinks(prev => ({ ...prev, liveLink: e.target.value }))}
                            placeholder={LIVE_SURVEY_PLACEHOLDER}
                            className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-gray-900"
                        />
                        <button
                            onClick={() => copyToClipboard(surveyLinks.liveLink || LIVE_SURVEY_PLACEHOLDER)}
                            className="p-2 rounded hover:opacity-80 transition"
                            style={{ color: colors[0] }}
                            title="Copy Link"
                        >
                            <Copy size={16} />
                        </button>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2 text-gray-900">Test Survey URL :</label>
                    <div className="flex items-center gap-2">
                        <input
                            type="url"
                            value={surveyLinks.testLink}
                            onChange={(e) => setSurveyLinks(prev => ({ ...prev, testLink: e.target.value }))}
                            placeholder={TEST_SURVEY_PLACEHOLDER}
                            className="flex-1 p-2 border border-gray-300 rounded text-gray-900 bg-gray-50"
                        />
                        <button
                            onClick={() => copyToClipboard(surveyLinks.testLink || TEST_SURVEY_PLACEHOLDER)}
                            className="p-2 rounded hover:opacity-80 transition"
                            style={{ color: colors[0] }}
                            title="Copy Link"
                        >
                            <Copy size={16} />
                        </button>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        onClick={handleSurveyLinkUpdate}
                        className="text-white px-4 py-2 rounded hover:opacity-90 transition"
                        style={{ backgroundColor: colors[0] }}
                    >
                        Update Survey Links
                    </button>
                </div>
            </div>

            <div className="mt-8 border-t pt-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Redirect Links</h3>
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-700">
                        <strong>📺 Advertisement Management:</strong> Use these URLs as your survey redirect links.
                        Ads will be displayed on these pages. Go to <strong>"Ad Management"</strong> in the sidebar to create and manage advertisements.
                    </p>
                    <p className="text-sm text-blue-700 mt-2">
                        <strong>💡 Note:</strong> Replace <code>[identifier]</code> with actual user IDs when implementing. Use the preview button to test with sample user IDs.
                    </p>
                </div>
                <div className="space-y-4">
                    
                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-900">Complete Status:</label>
                            <div className="flex items-center gap-2">
                                <div className="flex-1 p-2 text-gray-900 break-all">
                                    {generateRedirectUrl('10', project._id)}
                                </div>
                                <button
                                    onClick={() => copyToClipboard(generateRedirectUrl('10', project._id))}
                                    className="p-2 rounded hover:opacity-80 transition"
                                    style={{ color: colors[0] }}
                                    title="Copy Template"
                                >
                                    <Copy size={16} />
                                </button>
                                <button
                                    onClick={() => {
                                        const testUrl = `${generateRedirectUrl('10', project._id, true)}&test=true`;
                                        window.open(testUrl, '_blank');
                                    }}
                                    className="p-2 rounded hover:opacity-80 transition"
                                    style={{ color: colors[1] }}
                                    title="Preview with Sample User (Test Mode)"
                                >
                                    <Eye size={16} />
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-900">Terminate Status:</label>
                            <div className="flex items-center gap-2">
                                <div className="flex-1 p-2 text-gray-900 break-all">
                                    {generateRedirectUrl('20', project._id)}
                                </div>
                                <button
                                    onClick={() => copyToClipboard(generateRedirectUrl('20', project._id))}
                                    className="p-2 rounded hover:opacity-80 transition"
                                    style={{ color: colors[0] }}
                                    title="Copy Template"
                                >
                                    <Copy size={16} />
                                </button>
                                <button
                                    onClick={() => {
                                        const testUrl = `${generateRedirectUrl('20', project._id, true)}&test=true`;
                                        window.open(testUrl, '_blank');
                                    }}
                                    className="p-2 rounded hover:opacity-80 transition"
                                    style={{ color: colors[1] }}
                                    title="Preview with Sample User (Test Mode)"
                                >
                                    <Eye size={16} />
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-900">Over Quota Status:</label>
                            <div className="flex items-center gap-2">
                                <div className="flex-1 p-2 text-gray-900 break-all">
                                    {generateRedirectUrl('40', project._id)}
                                </div>
                                <button
                                    onClick={() => copyToClipboard(generateRedirectUrl('40', project._id))}
                                    className="p-2 rounded hover:opacity-80 transition"
                                    style={{ color: colors[0] }}
                                    title="Copy Template"
                                >
                                    <Copy size={16} />
                                </button>
                                <button
                                    onClick={() => {
                                        const testUrl = `${generateRedirectUrl('40', project._id, true)}&test=true`;
                                        window.open(testUrl, '_blank');
                                    }}
                                    className="p-2 rounded hover:opacity-80 transition"
                                    style={{ color: colors[1] }}
                                    title="Preview with Sample User (Test Mode)"
                                >
                                    <Eye size={16} />
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-900">Quality Term Status:</label>
                            <div className="flex items-center gap-2">
                                <div className="flex-1 p-2 text-gray-900 break-all">
                                    {generateRedirectUrl('30', project._id)}
                                </div>
                                <button
                                    onClick={() => copyToClipboard(generateRedirectUrl('30', project._id))}
                                    className="p-2 rounded hover:opacity-80 transition"
                                    style={{ color: colors[0] }}
                                    title="Copy Template"
                                >
                                    <Copy size={16} />
                                </button>
                                <button
                                    onClick={() => {
                                        const testUrl = `${generateRedirectUrl('30', project._id, true)}&test=true`;
                                        window.open(testUrl, '_blank');
                                    }}
                                    className="p-2 rounded hover:opacity-80 transition"
                                    style={{ color: colors[1] }}
                                    title="Preview with Sample User (Test Mode)"
                                >
                                    <Eye size={16} />
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-900">Survey Close Status:</label>
                            <div className="flex items-center gap-2">
                                <div className="flex-1 p-2 text-gray-900 break-all">
                                    {generateRedirectUrl('70', project._id)}
                                </div>
                                <button
                                    onClick={() => copyToClipboard(generateRedirectUrl('70', project._id))}
                                    className="p-2 rounded hover:opacity-80 transition"
                                    style={{ color: colors[0] }}
                                    title="Copy Template"
                                >
                                    <Copy size={16} />
                                </button>
                                <button
                                    onClick={() => {
                                        const testUrl = `${generateRedirectUrl('70', project._id, true)}&test=true`;
                                        window.open(testUrl, '_blank');
                                    }}
                                    className="p-2 rounded hover:opacity-80 transition"
                                    style={{ color: colors[1] }}
                                    title="Preview with Sample User (Test Mode)"
                                >
                                    <Eye size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                
            </div>

            {/* Postback Links Section */}
            <div className="mt-8 border-t pt-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Postback Links</h3>
                <div className="space-y-3">
                    <div>
                        <label className="block text-sm font-medium mb-1 text-gray-900">Postback URL:</label>
                        <input
                            type="url"
                            value={project.postbackLinks?.postbackURL || ''}
                            className="w-full p-2 border border-gray-300 rounded text-gray-900 bg-gray-50"
                            readOnly
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1 text-gray-900">Postback Active URL:</label>
                        <input
                            type="url"
                            value={project.postbackLinks?.postbackActiveURL || ''}
                            className="w-full p-2 border border-gray-300 rounded text-gray-900 bg-gray-50"
                            readOnly
                        />
                    </div>
                </div>
            </div>
        </div>
        );
    };

    const SupplierMappingTab = () => (
        <div className="max-w-[70rem] mx-auto bg-white shadow-lg rounded-xl p-8">
            <div className="p-6 border-b flex items-center justify-between bg-gray-50">
                <div className="flex items-center gap-4">
                    <span className="font-medium text-gray-700">Open for Mapping</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input
                            type="checkbox"
                            checked={openForMapping}
                            onChange={(e) => {
                                const newCheckedState = e.target.checked;
                                const actionText = newCheckedState ? 'show' : 'hide';
                                toast.info(`Are you sure you want to ${actionText} this project from all suppliers?`, {
                                    action: {
                                        label: 'Yes',
                                        onClick: async () => {
                                            setOpenForMapping(newCheckedState);
                                            const result = await apiCall(projectAPI.updateProject, projectId, { openForMapping: newCheckedState });
                                            if (result.success) {
                                                toast.success(`Project mapping visibility updated to ${newCheckedState ? 'shown' : 'hidden'}.`);
                                            } else {
                                                toast.error('Failed to update mapping visibility: ' + (result.error?.message || 'Unknown error'));
                                                setOpenForMapping(!newCheckedState); 
                                            }
                                        },
                                    },
                                    cancel: {
                                        label: 'No',
                                        onClick: () => toast.info('Mapping visibility change cancelled.'),
                                    },
                                    duration: 5000,
                                });
                            }}
                            className="sr-only peer"
                        />
                        <div 
                            className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"
                            style={{ 
                                '--tw-ring-color': colors[0] + '30',
                                backgroundColor: openForMapping ? colors[0] : '#d1d5db'
                            }}
                        ></div>
                    </label>
                </div>
                <div className="flex items-center gap-2">
                    {/* <button 
                        className="text-white px-4 py-2 rounded-md flex items-center gap-2 transition hover:opacity-90"
                        style={{ backgroundColor: colors[1] }}
                    >
                        <Download size={16} />
                        Export
                    </button> */}
                    {/* <button
                        onClick={handleRegenerateLinks}
                        className="text-white px-4 py-2 rounded-md flex items-center gap-2 transition hover:opacity-90"
                        style={{ backgroundColor: colors[0] }}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button> */}
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-white" style={{ backgroundColor: colors[0] }}>
                            <th className="px-3 py-3 text-left border-r border-opacity-30 border-white">S.No.</th>
                            <th className="px-3 py-3 text-left border-r border-opacity-30 border-white">SupplierCode</th>
                            <th className="px-3 py-3 text-left border-r border-opacity-30 border-white">SupplierName</th>
                            <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">Quota</th>
                            <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">ClickQuota</th>
                            <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">CPI</th>
                            <th className="px-3 py-3 text-left border-r border-opacity-30 border-white">SupplierProjectId</th>
                            <th className="px-3 py-3 text-left border-r border-opacity-30 border-white">SupplierUrl</th>
                            <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">TestLink</th>
                            <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">AllowTraffic</th>
                            <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">Security</th>
                            <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">Re Attempt</th>
                            <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">API</th>
                            <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">Status</th>
                            <th className="px-3 py-3 text-center">Action</th> 
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {project.suppliers?.map((supplier, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                                <td className="px-3 py-2 border-r text-gray-900">{index + 1}</td>
                                <td className="px-3 py-2 border-r font-medium" style={{ color: colors[0] }}>
                                    {supplier.supplierCode}
                                </td>
                                <td className="px-3 py-2 border-r text-gray-900">{supplier.supplierName}</td>
                                <td className="px-3 py-2 border-r text-center text-gray-900">{supplier.quota || 0}</td>
                                <td className="px-3 py-2 border-r text-center text-gray-900">{supplier.clickQuota || 0}</td>
                                <td className="px-3 py-2 border-r text-center text-gray-900">${supplier.cpi || 0}</td>
                                <td className="px-3 py-2 border-r text-gray-900">{supplier.supplierProjectId || '-'}</td>
                                <td className="px-3 py-2 border-r">
            <div className="flex items-center gap-2">
                <span 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: supplier.supplierUrl ? colors[1] : '#d1d5db' }}
                ></span>
                <div className="flex-1 min-w-0">
                    {supplier.supplierUrl ? (
                        <span
                            href={supplier.supplierUrl.replace('[identifier]', 'test_user_123')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs hover:opacity-80 transition text-blue-600 underline block truncate max-w-xs"
                            title={`Click to test: ${supplier.supplierUrl}`}
                        >
                            {supplier.supplierUrl}
                        </span>
                    ) : (
                        <span className="text-xs text-gray-400">No URL</span>
                    )}
                    {/* Show offerId if available */}
                    {supplier.offerId && (
                        <div className="text-xs text-gray-500 mt-1">
                            OfferId: {supplier.offerId}
                        </div>
                    )}
                </div>
                {/* Copy and Test buttons */}
                <div className="flex gap-1">
                    {supplier.supplierUrl && (
                        <>
                            <button
                                onClick={() => copyToClipboard(supplier.supplierUrl)}
                                className="p-1 rounded hover:opacity-80 transition"
                                style={{ color: colors[0] }}
                                title="Copy URL"
                            >
                                <Copy size={12} />
                            </button>
                            <button
                              onClick={() => {
                                if (!supplier.supplierUrl) {
                                  toast.error('Supplier URL is not set');
                                  return;
                                }
                            
                                try {
                                  // Replace [identifier] with test value
                                  const testUrl = supplier.supplierUrl.replace('[identifier]', 'test_user_123');
                                
                                  // Parse and append parameters
                                  const url = new URL(testUrl);
                                  url.searchParams.set('test', 'true');
                                  url.searchParams.set('pid', projectId);
                                
                                  if (supplier.offerId) {
                                    url.searchParams.set('offerId', supplier.offerId);
                                  }
                              
                                  window.open(url.toString(), '_blank');
                                } catch (err) {
                                  toast.error('Invalid URL');
                                }
                              }}
                              className="p-1 rounded hover:opacity-80 transition"
                              style={{ color: colors[1] }}
                              title="Test URL (Test Mode)"
                            >
                              <Eye size={12} />
                            </button>

                        </>
                    )}
                </div>
            </div>
        </td>
                                
                                <td className="px-3 py-2 border-r text-center">
                                    <input 
                                        type="checkbox" 
                                        checked={supplier.testLink} 
                                        onChange={(e) => handleToggleSupplierProperty(index, 'testLink', supplier.testLink)} 
                                        className="form-checkbox"
                                        style={{ accentColor: colors[0] }}
                                    />
                                </td>
                                <td className="px-3 py-2 border-r text-center">
                                    <input 
                                        type="checkbox" 
                                        checked={supplier.allowTraffic} 
                                        onChange={(e) => handleToggleSupplierProperty(index, 'allowTraffic', supplier.allowTraffic)} 
                                        className="form-checkbox"
                                        style={{ accentColor: colors[1] }}
                                    />
                                </td>
                                <td className="px-3 py-2 border-r text-center">
                                    <input 
                                        type="checkbox" 
                                        checked={supplier.security} 
                                        onChange={(e) => handleToggleSupplierProperty(index, 'security', supplier.security)} 
                                        className="form-checkbox"
                                        style={{ accentColor: colors[3] }}
                                    />
                                </td>
                                <td className="px-3 py-2 border-r text-center">
                                    <input 
                                        type="checkbox" 
                                        checked={supplier.reAttempt} 
                                        onChange={(e) => handleToggleSupplierProperty(index, 'reAttempt', supplier.reAttempt)} 
                                        className="form-checkbox"
                                        style={{ accentColor: colors[2] }}
                                    />
                                </td>
                                <td className="px-3 py-2 border-r text-center">
                                    <input 
                                        type="checkbox" 
                                        checked={supplier.api} 
                                        onChange={(e) => handleToggleSupplierProperty(index, 'api', supplier.api)} 
                                        className="form-checkbox"
                                        style={{ accentColor: colors[4] }}
                                    />
                                </td>
                                <td className="px-3 py-2 border-r text-center">
                                    <span 
                                        className="px-2 py-1 text-xs rounded-full font-medium text-white"
                                        style={{ 
                                            backgroundColor: supplier.status === 'active' ? colors[1] : colors[3] 
                                        }}
                                    >
                                        {(supplier.status || (supplier.allowTraffic ? 'active' : 'inactive')).toUpperCase()}
                                    </span>
                                </td>
                                <td className="px-3 py-2 text-center">
                                    <div className="flex items-center justify-center gap-1">
                                        <button 
                                            onClick={() => {
                                                setSupplierForRedirectsView(supplier);
                                                setShowSupplierRedirectsModal(true);
                                            }}
                                            className="p-1 rounded hover:opacity-80 transition" 
                                            style={{ color: colors[0] }}
                                            title="View Redirects"
                                        >
                                            <Eye size={14} />
                                        </button>
                                        <button 
  onClick={() => {
    setSupplierToEdit(supplier); 
    setShowEditSupplierForm(true); 
    setShowAddSupplier(false);
    
    // Pre-fill form with current values
    setCurrentSupplierFormData({
      supplierId: supplier._id, // This is critical
      supplierCode: supplier.supplierCode,
      supplierName: supplier.supplierName,
      quota: supplier.quota,
      clickQuota: supplier.clickQuota,
      cpi: supplier.cpi,
      supplierProjectId: supplier.supplierProjectId,
      testLink: supplier.testLink,
      allowTraffic: supplier.allowTraffic,
      security: supplier.security,
      reAttempt: supplier.reAttempt,
      api: supplier.api
    });
  }}
                                            className="p-1 rounded hover:opacity-80 transition" 
                                            style={{ color: colors[1] }}
                                            title="Edit Supplier"
                                        >
                                            <Edit size={14} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
               

            {/* Add Supplier Section */}
            {showAddSupplier && (
                <SupplierForm
                    initialData={{ 
                        supplierCode: '', supplierName: '', quota: 0, clickQuota: 0, cpi: 0,
                        supplierProjectId: '', supplierUrl: '', testLink: false, allowTraffic: true,
                        security: false, reAttempt: false, api: false
                    }}
                    onSubmit={handleAddSupplier} 
                    onCancel={() => setShowAddSupplier(false)}
                    formTitle="Add New Supplier to Project"
                    submitButtonText="Add Supplier"
                    availableSuppliers={suppliers.filter(
                    availableSupplier => !project.suppliers.some(
                    projectSupplier => projectSupplier.supplierCode === availableSupplier.supplierCode
                    )
                    )} 
                />
            )}

            {/* Edit Supplier Section */}
            {showEditSupplierForm && supplierToEdit && (
                <SupplierForm
                    initialData={{
                        ...supplierToEdit,
                        // Ensure we have the supplierId for lookup
                      supplierId: supplierToEdit._id 
                  }}
                  onSubmit={handleUpdateSupplier}
                  onCancel={() => {
                  setShowEditSupplierForm(false);
                  setSupplierToEdit(null); 
                  }}
                  formTitle={`Edit Supplier: ${supplierToEdit.supplierName}`}
                  submitButtonText="Update Supplier"
                  availableSuppliers={suppliers} 
                />
              )}

            {/* "Add New Supplier" Button at the bottom */}
            {!showAddSupplier && !showEditSupplierForm && (
                <div className="p-4 border-t bg-gray-50 flex justify-end">
                    <button
                        onClick={() => {
                            if (!openForMapping) {
                                toast.error("Please enable 'Open for Mapping' to add suppliers.");
                                return;
                            }
                            setShowAddSupplier(true);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                        disabled={!openForMapping} 
                    >
                        <Plus size={16} /> Add New Supplier
                    </button>
                    
                </div>
            )}

            {/* Message if no suppliers */}
            {project.suppliers && project.suppliers.length === 0 && !showAddSupplier && !showEditSupplierForm && (
                <p className="text-center text-gray-500 py-8">No suppliers added to this project yet. Click "Add New Supplier" to get started.</p>
            )}

            {/* Supplier Redirects Modal */}
            {showSupplierRedirectsModal && supplierForRedirectsView && (
                <SupplierRedirectsModal 
                    supplier={supplierForRedirectsView} 
                    onClose={() => setShowSupplierRedirectsModal(false)} 
                    allSuppliers={suppliers}
                />
            )}
            <div>
      
            {project.isApiProject && (
  <div className="mt-8 p-6 border-t bg-gray-50 rounded-lg">
   <div className="flex justify-between items-center mb-6">
  <div>
    <h3 className="text-lg font-semibold text-gray-800">Pre-Screen Templates</h3>
    <p className="text-sm text-gray-600 mt-1">
      Assign a pre-screen template to show questions before users access the actual survey.
    </p>
  </div>
  <div className="flex items-center gap-4">
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={showAllTemplates}
        onChange={(e) => setShowAllTemplates(e.target.checked)}
        className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
      />
      <span className="text-sm font-medium text-gray-700">Show All Templates</span>
    </label>
    {project.preScreenConfig?.enabled && (
      <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
        <CheckCircle size={16} />
        Template Assigned
      </div>
    )}
  </div>
</div>
    
    {/* Current Template Info */}
    {project.preScreenConfig?.enabled && project.preScreenConfig?.templateName && (
      <div className="mb-6 p-4 bg-white border border-green-200 rounded-lg">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
              <CheckCircle className="text-green-600" size={18} />
              Currently Using: {project.preScreenConfig.templateName}
            </h4>
            <p className="text-sm text-gray-600 mt-1">
              This template will be shown before the main survey
            </p>
          </div>
          <button
            onClick={() => {
              // Remove template assignment
              const updatedProject = {
                ...project,
                preScreenConfig: {
                  enabled: false,
                  templateId: null,
                  templateName: null
                }
              };
              apiCall(() => projectAPI.updateProject(projectId, {
                preScreenConfig: updatedProject.preScreenConfig
              })).then(response => {
                if (response.success) {
                  toast.success('Template removed successfully');
                  loadProject();
                } else {
                  toast.error('Failed to remove template');
                }
              });
            }}
            className="text-red-600 hover:text-red-800 text-sm font-medium"
          >
            Remove Template
          </button>
        </div>
      </div>
    )}
    
    {loadingTemplates ? (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading templates...</p>
      </div>
    ) : templates.length > 0 ? (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
{(showAllTemplates ? templates : 
  (project.preScreenConfig?.enabled ? 
    templates.filter(t => project.preScreenConfig?.templateId === t._id) : 
    templates.slice(0, 3) // Show first 3 templates when none assigned
  )
).map(template => {
    const isAssigned = project.preScreenConfig?.templateId === template._id;
    
    return (
      <div 
        key={template._id} 
        className={`border-2 rounded-xl p-6 transition-all duration-300 ${
          isAssigned
            ? 'border-green-500 bg-green-50 shadow-lg' 
            : 'border-gray-200 bg-white hover:shadow-md hover:border-blue-300'
        }`}
      >
        {/* Template Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h4 className="font-bold text-gray-800 text-lg flex items-center gap-2">
              {isAssigned && <CheckCircle className="text-green-600" size={20} />}
              {template.name}
            </h4>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
              {template.description || 'No description provided'}
            </p>
          </div>
        </div>

      
     
{isAssigned ? (
  <div className="space-y-2">
    <div className="w-full px-4 py-3 bg-green-100 text-green-800 rounded-lg text-center font-medium text-sm">
      Currently Active
    </div>
    <div className="flex gap-2">
    <button
  onClick={() => {
    const testIdentifier = `test_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const testUrl = `/prescreen/${projectId}/${testIdentifier}?test=true`;
    window.open(testUrl, '_blank');
  }}
  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors"
>
  Test Template
</button>
      <button
        onClick={() => {
          // Remove current template
          const updatedConfig = {
            enabled: false,
            templateId: null,
            templateName: null
          };
          apiCall(() => projectAPI.updateProject(projectId, {
            preScreenConfig: updatedConfig
          })).then(response => {
            if (response.success) {
              toast.success('Template removed successfully');
              loadProject();
            } else {
              toast.error('Failed to remove template');
            }
          });
        }}
        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium transition-colors"
      >
        Remove
      </button>
    </div>
  </div>
) : (
  <button
    onClick={() => handleAssignTemplate(template._id)}
    disabled={project.preScreenConfig?.enabled && !showAllTemplates}
    className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium transition-colors"
  >
    {project.preScreenConfig?.enabled && !showAllTemplates ? 'Another Template Active' : 'Use This Template'}
  </button>
)}
      </div>
    );
  })}
</div>
    ) : (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
        <div className="text-gray-400 text-5xl mb-4">📋</div>
        <h4 className="text-lg font-semibold text-gray-600 mb-2">No Templates Available</h4>
        <p className="text-gray-500 mb-4">
          Create pre-screen templates first to assign them to API projects.
        </p>
        <button
          onClick={() => onNavigate('prescreen-template')}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
        >
          Create Templates
        </button>
      </div>
    )}

    {/* Analytics Section */}
   
  </div>
)}
            </div>
            </div>
        </div>
        
    );

    const ProjectReportTab = () => (
        <div className="max-w-[68rem] mx-auto bg-white shadow-lg rounded-xl p-8">
          <div className="flex justify-end mb-4">
  <button
    onClick={handleExportReport}
    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
  >
    <Download size={16} />
    Export Full Report
  </button>
</div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        {/* Changed to lg:grid-cols-5 to accommodate the new card */}
        <div className="p-4 rounded-lg border" style={{ backgroundColor: colors[0] + '10', borderColor: colors[0] + '30' }}>
          <h4 className="text-sm font-medium mb-2 text-gray-900">Total Starts</h4>
          <p className="text-2xl font-bold text-gray-900">
            {project.metrics?.totalStarts || 0}
          </p>
        </div>
        <div className="p-4 rounded-lg border" style={{ backgroundColor: colors[1] + '10', borderColor: colors[1] + '30' }}>
          <h4 className="text-sm font-medium mb-2 text-gray-900">Completes</h4>
          <p className="text-2xl font-bold text-gray-900">
            {project.metrics?.completes || 0}
          </p>
        </div>
        <div className="p-4 rounded-lg border" style={{ backgroundColor: colors[3] + '10', borderColor: colors[3] + '30' }}>
          <h4 className="text-sm font-medium mb-2 text-gray-900">Terminates</h4>
          <p className="text-2xl font-bold text-gray-900">
            {project.metrics?.terminates || 0}
          </p>
        </div>
        <div className="p-4 rounded-lg border" style={{ backgroundColor: colors[2] + '10', borderColor: colors[2] + '30' }}>
          <h4 className="text-sm font-medium mb-2 text-gray-900">Over Quota</h4>
          <p className="text-2xl font-bold text-gray-900">
            {project.metrics?.overQuota || 0}
          </p>
        </div>
        {/* NEW: Dropouts Card */}
        <div className="p-4 rounded-lg border" style={{ backgroundColor: (colors[4] || '#ef4444') + '10', borderColor: (colors[4] || '#ef4444') + '30' }}>
          <h4 className="text-sm font-medium mb-2 text-gray-900">Dropouts</h4>
          <p className="text-2xl font-bold text-gray-900">
            {project.metrics?.dropOuts || 0}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Project Progress</h4>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Sample Size:</span>
              <span className="font-medium text-gray-900">{project.sampleSize}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Completed:</span>
              <span className="font-medium text-gray-900">
                {project.metrics?.completes || 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Remaining:</span>
              <span className="font-medium text-gray-900">
                {project.sampleSize - (project.metrics?.completes || 0)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="h-4 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, project.sampleSize > 0 ? ((project.metrics?.completes || 0) / project.sampleSize) * 100 : 0)}%`,
                  backgroundColor: colors[0]
                }}
              ></div>
            </div>
            <div className="text-sm text-gray-600">
              {project.sampleSize > 0 ? (((project.metrics?.completes || 0) / project.sampleSize) * 100).toFixed(1) : 0}% Complete
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Project Financial Details</h4>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Project CPI:</span>
              <span className="font-medium text-gray-900">${project.projectCPI}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Revenue:</span>
              <span className="font-medium text-gray-900">
                ${((project.metrics?.completes || 0) * project.projectCPI).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Incidence Rate:</span>
              <span className="font-medium text-gray-900">
                {project.metrics?.totalStarts > 0
                  ? (((project.metrics?.completes || 0) + (project.metrics?.overQuota || 0)) / project.metrics.totalStarts * 100).toFixed(2)
                  : 0}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Project Status:</span>
              <span
                className="font-medium capitalize"
                style={{ color: project.status === 'active' ? colors[1] : '#6b7280' }}
              >
                {project.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Additional metrics for group projects */}
      {project.projectType === 'group' && project.childProjects?.length > 0 && (
        <div className="mt-8">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Child Projects Overview</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-gray-200 rounded-lg">
              <thead>
                <tr className="text-white" style={{ backgroundColor: colors[0] }}>
                  <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Project Name</th>
                  <th className="px-4 py-3 text-center border-r border-opacity-30 border-white">Sample Size</th>
                  <th className="px-4 py-3 text-center border-r border-opacity-30 border-white">Completes</th>
                  <th className="px-4 py-3 text-center border-r border-opacity-30 border-white">Progress</th>
                  <th className="px-4 py-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {project.childProjects.map((child, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 border-r font-medium text-gray-900">{child.projectName}</td>
                    <td className="px-4 py-3 border-r text-center text-gray-900">{child.sampleSize}</td>
                    <td className="px-4 py-3 border-r text-center text-gray-900">
                      {child.metrics?.completes || 0}
                    </td>
                    <td className="px-4 py-3 border-r text-center text-gray-900">
                      {/* Apply Math.min(100, ...) here as well for child project progress */}
                      {child.sampleSize > 0 ? (Math.min(100, ((child.metrics?.completes || 0) / child.sampleSize) * 100)).toFixed(1) : 0}%
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className="px-2 py-1 text-xs rounded-full text-white"
                        style={{
                          backgroundColor: child.status === 'active' ? colors[1] : '#6b7280'
                        }}
                      >
                        {child.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* NEW: Recent Sessions Table */}
     {/* NEW: Recent Sessions Table */}
      <div className="mt-8">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Sessions</h4>
        {loadingSessions ? (
          <div className="text-gray-500">Loading recent sessions...</div>
        ) : errorSessions ? (
          <div className="text-red-600">{errorSessions}</div>
        ) : recentSessions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-gray-200 rounded-lg">
              <thead>
                <tr className="text-white" style={{ backgroundColor: colors[0] }}>
                  <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Identifier</th>
                  <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Hashed Identifier</th>
                  <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Offer ID</th>
                  <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Supplier Name</th>
                  <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Status</th>
                  <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Reason</th>
                  <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">User IP</th>
                  <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">User Agent</th>
                  <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Device</th>
                  <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Start Date/Time</th>
                  <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">End Date/Time</th>
                  <th className="px-4 py-3 text-left">Is Test</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentSessions.map((session) => (
                  <tr key={session._id.$oid || session._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 border-r font-medium text-gray-900">{session.rawIdentifier}</td>
                    <td className="px-4 py-3 border-r font-medium text-gray-900">{session.identifier}</td>
                    <td className="px-4 py-3 border-r text-gray-900">{session.offerId || 'N/A'}</td>
                    <td className="px-4 py-3 border-r text-gray-900">{session.supplierName || 'N/A'}</td>
                    <td className="px-4 py-3 border-r text-gray-900 capitalize">{session.status}</td>
                    <td className="px-4 py-3 border-r text-gray-900">{session.reason || 'N/A'}</td>
                    <td className="px-4 py-3 border-r text-gray-900">{session.user_ip}</td>
                    <td className="px-4 py-3 border-r text-gray-900 truncate max-w-xs">{session.user_agent}</td>
                    <td className="px-4 py-3 border-r text-gray-900 truncate max-w-xs">{session.deviceType}</td>
                    <td className="px-4 py-3 border-r text-gray-900">{formatDate(session.created_at?.$date || session.created_at)}</td>
                    <td className="px-4 py-3 border-r text-gray-900">{formatDate(session.completed_at?.$date || session.completed_at)}</td>
                    <td className="px-4 py-3 text-gray-900">{session.isTest ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-gray-500">No recent sessions found for this project.</div>
        )}
      </div>
    
    </div>
  );

    return (
        <div className="p-4 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => onNavigate('project-list')}
                            className="font-medium hover:opacity-80 transition text-blue-600"
                        >
                            ← Back to Projects
                        </button>
                        <h2 className="text-xl font-bold text-gray-900">{project.projectName}</h2>
                        <span
                            className={`px-3 py-1 text-sm rounded-full font-medium text-white ${getStatusDotColorClass(project.status)}`}
                        >
                            {project.status?.toUpperCase()}
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <select
                            value={getDisplayStatus(projectStatus)}
                            onChange={(e) => setProjectStatus(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 text-gray-900"
                        >
                            <option value="Active">Active</option>
                            <option value="InActive">InActive</option>
                            <option value="RFQ">RFQ</option>
                            <option value="Closed">Closed</option>
                            <option value="Invoiced">Invoiced</option>
                            <option value="Tracker">Tracker</option>
                        </select>
                        <button
                            onClick={handleStatusUpdate}
                            className="text-white font-semibold px-4 py-2 rounded-md transition hover:opacity-90"
                            style={{ backgroundColor: colors[0] }}
                        >
                            Update Status
                        </button>
                        <button
                            onClick={handleEditProject}
                            className="text-white font-semibold px-4 py-2 rounded-md flex items-center gap-2 transition hover:opacity-90"
                            style={{ backgroundColor: colors[1] }}
                        >
                            <Edit size={16} />
                            Edit
                        </button>
                        {project && !project.parentProject && (
                        <button
                          onClick={handleCloneProject}
                          className="text-white font-semibold px-4 py-2 rounded-md flex items-center gap-2 transition hover:opacity-90"
                          style={{ backgroundColor: colors[4] || '#8b5cf6' }}
                        >
                          <Copy size={16} />
                          Clone
                        </button>
                        )}
                        {/* <button
                            onClick={handleRegenerateLinks}
                            className="text-white font-semibold px-4 py-2 rounded-md flex items-center gap-2 transition hover:opacity-90"
                            style={{ backgroundColor: colors[2] }}
                        >
                            <RefreshCw size={16} />
                            Regenerate Links
                        </button> */}
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200 bg-white rounded-t-lg overflow-hidden shadow-sm">
                {allowedTabs.map((tab, index) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className="px-6 py-3 font-medium text-white transition-all duration-200 hover:opacity-90 flex-1"
                        style={{
                            backgroundColor: activeTab === tab.id ? colors[index] : '#6B7280'
                        }}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
            </div>

            {/* Tab Content */}
            <div className="mb-6">
                {activeTab === 'detail' && <ProjectDetailTab />}
                {activeTab === 'survey' && <SurveyLinkTab />}
                {activeTab === 'supplier' && <SupplierMappingTab />}
                {activeTab === 'report' && <ProjectReportTab />}
            </div>
        </div>
    );
};

export default ProjectDetail;

```

API.JS

```jsx
import axios from 'axios';
 
const API_BASE_URL = 'http://localhost:5001/api';
// const API_BASE_URL = 'https://pmtool.zephyrsample.com/api';
const BASE_URL = API_BASE_URL; // Adjust if needed
 
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});
 
 
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};
 
api.interceptors.request.use(
  (config) => {
    
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
 
 
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
 
 
export const userAPI = {
  getUsers: () => {
    return api.get('/auth/users');
  }
};
 
export const tolunaAPI = {
  getSurveys: (params = {}) => {
    return api.get('/tolunaapi/surveys', { params });
  },
  getTargetingInfo: (data) => {
    return api.post('/tolunaapi/targeting-info', data);
  },
    getStudyTypes: () => {
    return axios.get(`${API_BASE_URL}/tolunaapi/study-types`, {
      headers: getAuthHeader()
    });
  },
  
  getQuestionCategories: () => {
    return axios.get(`${API_BASE_URL}/tolunaapi/question-categories`, {
      headers: getAuthHeader()
    });
  },
  
  getQuestionData: (questionID, cultureID) => {
    return axios.get(`${API_BASE_URL}/tolunaapi/question-data/${questionID}/${cultureID}`, {
      headers: getAuthHeader()
    });
  },
  getEnhancedTargetingInfo: (data) => {
  return axios.post(`${API_BASE_URL}/tolunaapi/enhanced-targeting-info`, data, {
    headers: getAuthHeader()
  });
}
};
 
export const preScreenAPI = {
  
  getQuestions: (params = {}) => {
    return api.get('/pre-screens', { params });
  },
 
  
  getQuestion: (id) => {
    return api.get(`/pre-screens/${id}`);
  },
 
  
  createQuestion: (data) => {
    return api.post('/pre-screens', data);
  },
 
  
  updateQuestion: (id, data) => {
    return api.put(`/pre-screens/${id}`, data);
  },
 
  
  deleteQuestion: (id) => {
    return api.delete(`/pre-screens/${id}`);
  },
 
  
  getQuestionsByFilters: (filters = {}) => {
    return api.get('/pre-screens/filter', { params: filters });
  }
};
 
export const preScreenTemplateAPI = {
  
  getTemplates: (params = {}) => {
    return api.get('/pre-screen-templates', { params });
  },
 
  
  getTemplate: (id) => {
    return api.get(`/pre-screen-templates/${id}`);
  },
 
  
  createTemplate: (data) => {
    return api.post('/pre-screen-templates', data);
  },
 
  
  updateTemplate: (id, data) => {
    return api.put(`/pre-screen-templates/${id}`, data);
  },
 
  
  deleteTemplate: (id) => {
    return api.delete(`/pre-screen-templates/${id}`);
  },
 
  
  getAvailableQuestions: (id) => {
    return api.get(`/pre-screen-templates/${id}/available-questions`);
  }
};
 
 
export const utilsAPI = {
  getCountries: () => {
    return api.get('/utils/countries');
  },
  getLanguages: () => {
    return api.get('/utils/languages');
  }
};
 
 
export const projectAPI = {
  
  getProjects: (params = {}) => {
    return api.get('/projects', { params });
  },
 
  
  getProject: (id) => {
    return api.get(`/projects/${id}`);
  },
 
  
  createProject: (data) => {
    return api.post('/projects', data);
  },
 
  
  createGroupProject: (data) => {
    return api.post('/projects/group', data);
  },
 
  
  updateProject: (id, data) => {
    return api.put(`/projects/${id}`, data);
  },
 
  
  deleteProject: (id) => {
    return api.delete(`/projects/${id}`);
  },
 
  
  getProjectReport: (id) => {
    return api.get(`/projects/${id}/report`);
  },
 
  
  regenerateLinks: (id) => {
    return api.put(`/projects/${id}/regenerate-links`);
  },
 
  
  getStatusSummary: () => {
    return api.get('/projects/summary/status');
  },
  
  getAllNonRFQProjects: () => {
    return api.get('/reports/all-non-rfq-projects');
  },
 
  
  bulkUpdateStatus: (projectIds, status) => {
    return api.put('/projects/bulk/status', { projectIds, status });
  },
 
  
  getSuppliers: (projectId) => {
    return api.get(`/projects/${projectId}/suppliers`);
  },
 
  addSupplier: (projectId, supplierData) => {
    return api.post(`/projects/${projectId}/suppliers`, supplierData);
  },
 
  updateSupplier: (projectId, supplierId, supplierData) => {
    return api.put(`/projects/${projectId}/suppliers/${supplierId}`, supplierData);
  },
 
  deleteSupplier: (projectId, supplierId) => {
    return api.delete(`/projects/${projectId}/suppliers/${supplierId}`);
  },
 
  
  getSurveyResponses: (projectId, params = {}) => {
    return api.get(`/projects/${projectId}/responses`, { params });
  },
 
  
  startSurvey: (projectId, data = {}) => {
    return api.post(`/projects/survey/start/${projectId}`, data);
  },
 
  completeSurvey: (projectId, data) => {
    return api.post(`/projects/survey/complete/${projectId}`, data);
  },
  getRecentSessions: (projectId, limit = 5) => {
    return api.get(`/projects/${projectId}/sessions/recent`, { params: { limit } });
  },
 
   getProjectReport: (projectId, reportType) => {
    return api.get(`/reports/${reportType}/${projectId}`);
  },
  
  getProjects: (params = {}) => {
    return api.get('/projects', { params });
  },
};
 
 
export const dashboardAPI = {
  /**
   * Fetches all dashboard data from the backend.
   * @param {object} params - Object containing query parameters like startDate and endDate.
   * @returns {Promise<AxiosResponse>} A promise that resolves to the dashboard data.
   */
  getDashboardData: (params = {}) => {
    return api.get('/dashboard', { params });
  },
  getCompletesDetails: (params) => api.get('/dashboard/completes-details', { params }),
  getRevenueData: (params = {}) => {
    return api.get('/revenue', { params });
  }
};
 
export const revenueAPI = {
  getRevenueData: (params = {}) => {
    return api.get('/revenue', { params });
  },
  downloadMonthlyReport: (month) => {
    return api.get('/revenue/monthly-report', {
      params: { month },
      responseType: 'blob'
    });
  }
};
 
export const clientAPI = {
  getClients: () => {
    return api.get('/clients');
  },
 
  createClient: (data) => {
    return api.post('/clients', data);
  },
 
  updateClient: (id, data) => {
    return api.put(`/clients/${id}`, data);
  },
 
  deleteClient: (id) => {
    return api.delete(`/clients/${id}`);
  },
  
  getClientReport: (clientId, startDate, endDate) => {
    return api.get(`/client-reports/${clientId}`, {
      params: { startDate, endDate }
    });
  },
  
  exportClientReport: (clientId, startDate, endDate) => {
    return api.get(`/client-reports/export/${clientId}`, {
      params: { startDate, endDate },
      responseType: 'blob'
    });
  }
};
 
 
export const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};
 
 
export const staticDataAPI = {
  getCountries: () => {
    
    return Promise.resolve({
      data: {
        success: true,
        data: [
          { code: 'US', name: 'United States' },
          { code: 'IN', name: 'India' },
          { code: 'UK', name: 'United Kingdom' },
          { code: 'CA', name: 'Canada' },
          { code: 'AU', name: 'Australia' },
          { code: 'DE', name: 'Germany' },
          { code: 'FR', name: 'France' },
          { code: 'JP', name: 'Japan' },
          { code: 'BR', name: 'Brazil' },
          { code: 'MX', name: 'Mexico' }
        ]
      }
    });
  },
 
  getLanguages: () => {
    return Promise.resolve({
      data: {
        success: true,
        data: [
          { code: 'en', name: 'English' },
          { code: 'es', name: 'Spanish' },
          { code: 'fr', name: 'French' },
          { code: 'de', name: 'German' },
          { code: 'pt', name: 'Portuguese' },
          { code: 'ja', name: 'Japanese' },
          { code: 'zh', name: 'Chinese' },
          { code: 'hi', name: 'Hindi' },
          { code: 'ar', name: 'Arabic' },
          { code: 'ru', name: 'Russian' }
        ]
      }
    });
  },
 
  getCurrencies: () => {
    return Promise.resolve({
      data: {
        success: true,
        data: [
          { code: 'USD', name: 'US Dollar', symbol: '$' },
          { code: 'EUR', name: 'Euro', symbol: '€' },
          { code: 'GBP', name: 'British Pound', symbol: '£' },
          { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
          { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
          { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
          { code: 'JPY', name: 'Japanese Yen', symbol: '¥' }
        ]
      }
    });
  }
};
 
 
export const handleAPIError = (error) => {
  if (error.response) {
    
    const message = error.response.data?.error || error.response.data?.message || 'Server error occurred';
    return { type: 'server', message, status: error.response.status };
  } else if (error.request) {
    
    return { type: 'network', message: 'Network error. Please check your connection.' };
  } else {
    
    return { type: 'client', message: error.message || 'An unexpected error occurred' };
  }
};
 
 
export const apiCall = async (apiFunction, ...args) => {
  try {
    const response = await apiFunction(...args);
    return { success: true, data: response.data };
  } catch (error) {
    const errorInfo = handleAPIError(error);
    console.error('API Error:', errorInfo);
    return { success: false, error: errorInfo };
  }
};

export const prescreenAPI = {
  // Get available templates for project
  getAvailableTemplates: (projectId) => 
    fetch(`${BASE_URL}/prescreen/project/${projectId}/templates`).then(res => res.json()),

  // Configure prescreen for project
  configurePrescreen: (projectId, config) => 
    fetch(`${BASE_URL}/prescreen/project/${projectId}/configure`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    }).then(res => res.json()),

  // Get prescreen form data
  getPrescreenForm: (projectId, identifier, isTest = false) => 
    fetch(`${BASE_URL}/prescreen/${projectId}/${identifier}${isTest ? '?test=true' : ''}`).then(res => res.json()),

  // Submit prescreen responses
  submitPrescreen: (projectId, identifier, responses, isTest = false) => 
    fetch(`${BASE_URL}/prescreen/${projectId}/${identifier}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ responses, isTest })
    }).then(res => res.json()),

  // Get prescreen analytics
  getPrescreenAnalytics: (projectId) => 
    fetch(`${BASE_URL}/prescreen/project/${projectId}/analytics`).then(res => res.json())
};
export default api;
```

APP.JSX

```jsx
import React, { useState, useMemo, useEffect } from 'react';
import { ChevronDown, Calendar } from 'lucide-react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, useParams } from 'react-router-dom';
import { Toaster } from 'sonner';
import moment from 'moment-timezone';

import LandingPage from './components/LandingPage';

// Existing Components
import Sidebar from './components/Sidebar';

import Dashboard from './components/Dashboard';
import AddUser from './components/AddUser';
import SingleProject from './components/AddSingleproject';
import GroupProject from './components/AddGroupproject';
import AdManagement from './components/AdManagement';

import { ProjectList } from './components/ProjectList';
import ProjectDetail from './components/ProjectDetail';
import Profile from './components/Profile';

// Client Management Components
import { ClientList} from './components/ClientList';
import { AddClient} from './components/AddClient';
import { UpdateClient } from './components/UpdateClient'; 
// Supplier Management Components
import { SupplierList } from './components/SupplierList';
import { AddSupplier } from './components/AddSupplier';
import { UpdateSupplier } from './components/UpdateSupplier'; 

import RevenueDashboardContent from './components/RevenueDashboardContent';
import ReportGenerator from './components/Reports/ProjectReport';
import ClientReportGenerator from './components/Reports/ClientReport';
import SupportForm from './components/Support';
import  APIsurveyList  from './components/ApiSurveySelector';
import ApiDashboard from './components/ApiDashboard';
import QuestionForm from './components/QuestionForm';
import PreScreenTemplate from './components/PreScreenTemplate';
import PrescreenSurvey from './components/PrescreenSurvey';
function AppContent() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  useEffect(() => {
    if (isAuthenticated && location.pathname === '/') {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate, location.pathname]);

  // Revenue Dashboard States
  const [selectedPeriod, setSelectedPeriod] = useState('Yearly');
  const [viewMode, setViewMode] = useState('Revenue');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCustomDateModal, setShowCustomDateModal] = useState(false);
  // Initialize custom dates based on current EST month, matching RevenueDashboardContent
  const todayInEST = moment().tz('America/New_York');
  const firstDayOfCurrentMonthEST = todayInEST.startOf('month').format('YYYY-MM-DD');
  const lastDayOfCurrentMonthEST = todayInEST.endOf('month').format('YYYY-MM-DD');

  const [customStartDate, setCustomStartDate] = useState(firstDayOfCurrentMonthEST); // Change this line
  const [customEndDate, setCustomEndDate] = useState(lastDayOfCurrentMonthEST); 
  
  
  // Sidebar and Navigation States
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState(localStorage.getItem('activePage') || 'dashboard');
  
  useEffect(() => {
    localStorage.setItem('activePage', activePage);
  }, [activePage]);

  const periods = ['Yearly', 'Quarterly', 'Monthly', 'Custom'];

  const [selectedProjectId, setSelectedProjectId] = useState(null);

  // Revenue Dashboard Handlers
  const handlePeriodChange = (period) => {
    if (period === 'Custom') {
      setShowCustomDateModal(true);
    } else {
      setSelectedPeriod(period);
    }
    setShowDropdown(false);
  };

  const handleCustomDateSubmit = () => {
    setSelectedPeriod('Custom');
    setShowCustomDateModal(false);
  };

  // Sidebar Handlers
  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  
  const handlePageChange = (pageKey, payload = null) => { 
      setActivePage(pageKey);
      let path = '';
      let params = new URLSearchParams();
      let extractedId = null;

      if (typeof payload === 'object' && payload !== null) {
        if (payload.statusFilter) {
          params.set('status', payload.statusFilter);
        }
        if (payload._id) {
          extractedId = payload._id;
        }
      } else if (typeof payload === 'string') {
        extractedId = payload; 
      }

      switch (pageKey) {
          case 'client-list':
              path = '/client/list';
              break;
          case 'add-client':
              path = '/client/add';
              break;
          case 'update-client':
             
              path = extractedId ? `/client/update/${extractedId}` : '/client/list'; 
              break;
          case 'supplier-list':
              path = '/supplier/list';
              break;
          case 'add-supplier':
              path = '/supplier/add';
              break;
          case 'update-supplier':
              
              path = extractedId ? `/supplier/update/${extractedId}` : '/supplier/list'; 
              break;
          case 'dashboard':
              path = '/dashboard';
              break;
          case 'profile':
              path = '/profile';
              break;
          case 'adduser':
              path = '/adduser';
              break;
         case 'project-list':
              path = '/project/list';
              if (payload) {
                const params = new URLSearchParams();

                const validstatuses = ['all', 'active', 'inactive', 'rfq', 'closed', 'invoiced', 'tracker'];
                if (payload.status && validstatuses.includes(payload.status)) {
                  params.set('status', payload.status);
                }

                if (payload.search && typeof payload.search === 'string') {
                  const sanitizedSearch = payload.search.trim();
                  if (sanitizedSearch && !sanitizedSearch.includes('function')) {
                    params.set('search', sanitizedSearch);
                  }
                }

                if (payload.showOnlyMatch) params.set('showOnlyMatch', 'true');
                path += `?${params.toString()}`;
              }
              break;
          case 'create-project':
              path = '/project/create';
              break;
          case 'singleproject':
              path = '/project/singleproject';
              break;
          case 'groupproject':
              path = '/project/groupproject';
              break;
          case 'question':
              path = '/library/question';
              break;
          case 'prescreen-template':
              path = '/library/prescreen';
              break;
          case 'search':
              path = '/library/search';
              break;
          case 'project-report':
              path = '/report/project';
              break;
          case 'client-report':
              path = '/report/client';
              break;
          case 'supplier-report':
              path = '/report/supplier';
              break;
          case 'group-report':
              path = '/report/group';
              break;
          case 'daily-progress':
              path = '/report/daily';
              break;
          case 'project-report-2':
              path = '/report/project-2';
              break;
          case 'tsign-report':
              path = '/report/tsign';
              break;
          case 'statistics-report':
              path = '/report/statistics';
              break;
          case 'centryloi-report':
              path = '/report/router';
              break;
          case 'support':
              path = '/support';
              break;
          case 'vendorcrm':
              path = '/vendorcrm';
              break;
          case 'ad-management':
              path = '/ad-management';
              break;
          case 'revenue':
              path = '/revenue';
              break;
              case 'api-project':
              path = '/project/apiproject';
              break;
          case 'api-dashboard':
              path = '/api-dashboard';
              break;
          default:
              
              path = typeof payload === 'string' ? `/${payload}` : `/${pageKey}`;
      }
      navigate(path);
  };

  // Login Handler
  const handleAppLogin = () => {
    setIsAuthenticated(true);
    navigate('/dashboard');
  };

   const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('activePage');
    localStorage.removeItem('expandedSidebarItems');
    setIsAuthenticated(false);
    navigate('/');
  };

  // This handler is specifically for project-related navigation where an ID might be involved.
  const handleProjectNavigate = (pageKey, projectId = null, clonedData = null) => {
    setSelectedProjectId(projectId);
    setActivePage(pageKey);

    let path = '';
    // Use a state to pass clonedData for new project creation forms
    let state = clonedData ? { clonedProjectData: clonedData } : null;

    switch(pageKey) {
      case 'project-detail':
        path = `/project/detail/${projectId}`;
        break;
      case 'singleproject':
        // If clonedData exists, we're cloning, so navigate to the form with no ID in the URL
        path = projectId && !clonedData ? `/project/singleproject/${projectId}` : '/project/singleproject';
        break;
      case 'groupproject':
        // If clonedData exists, we're cloning, so navigate to the form with no ID in the URL
        path = projectId && !clonedData ? `/project/groupproject/${projectId}` : '/project/groupproject';
        break;
      case 'create-project':
        path = '/project/create';
        break;
      case 'project-list':
        path = '/project/list';
        break;
      default:
        path = `/${pageKey.replace(/-/g, '/')}`;
        break;
    }
    // Pass the state object to navigate
    navigate(path, { state: state });
  };

  // Main Page Content Renderer
  const renderPageContent = () => {
    const currentPath = location.pathname;
    let pageToRender = 'dashboard';

    
    if (currentPath === '/dashboard') pageToRender = 'dashboard';
    else if (currentPath === '/profile') pageToRender = 'profile';
    else if (currentPath === '/adduser') pageToRender = 'adduser';
    else if (currentPath === '/api-dashboard') pageToRender = 'api-dashboard';
    else if (currentPath.startsWith('/project/list')) pageToRender = 'project-list';
    else if (currentPath.startsWith('/project/detail/')) pageToRender = 'project-detail';
    else if (currentPath.startsWith('/project/create')) pageToRender = 'create-project';
    else if (currentPath.startsWith('/project/singleproject')) pageToRender = 'singleproject';
    else if (currentPath.startsWith('/project/groupproject')) pageToRender = 'groupproject';
    else if (currentPath.startsWith('/project/apiproject')) pageToRender = 'api-project';
    else if (currentPath.startsWith('/client/list')) pageToRender = 'client-list';
    else if (currentPath.startsWith('/client/add')) pageToRender = 'add-client';
    else if (currentPath.startsWith('/client/update')) pageToRender = 'update-client'; 
    else if (currentPath.startsWith('/supplier/list')) pageToRender = 'supplier-list';
    else if (currentPath.startsWith('/supplier/add')) pageToRender = 'add-supplier';
    else if (currentPath.startsWith('/supplier/update')) pageToRender = 'update-supplier'; 
    else if (currentPath.startsWith('/library/question')) pageToRender = 'question';
    else if (currentPath.startsWith('/library/prescreen')) pageToRender = 'prescreen-template';
    else if (currentPath.startsWith('/library/search')) pageToRender = 'search';
    else if (currentPath.startsWith('/report/project')) pageToRender = 'project-report';
    else if (currentPath.startsWith('/report/client')) pageToRender = 'client-report';
    else if (currentPath.startsWith('/report/supplier')) pageToRender = 'supplier-report';
    else if (currentPath.startsWith('/report/group')) pageToRender = 'group-report';
    else if (currentPath.startsWith('/report/daily')) pageToRender = 'daily-progress';
    else if (currentPath.startsWith('/report/project-2')) pageToRender = 'project-report-2';
    else if (currentPath.startsWith('/report/tsign')) pageToRender = 'tsign-report';
    else if (currentPath.startsWith('/report/statistics')) pageToRender = 'statistics-report';
    else if (currentPath.startsWith('/report/router')) pageToRender = 'centryloi-report';
    else if (currentPath.startsWith('/support')) pageToRender = 'support';
    else if (currentPath.startsWith('/vendorcrm')) pageToRender = 'vendorcrm';
    else if (currentPath.startsWith('/ad-management')) pageToRender = 'ad-management';
    else if (currentPath.startsWith('/revenue')) pageToRender = 'revenue'; 
    
    if (currentPath === '/' && isAuthenticated) {
        pageToRender = 'dashboard';
    }

    // Get cloned data from location state if available
    const clonedProjectData = location.state?.clonedProjectData || null;

    switch (pageToRender) {
      // Client Management Pages
      case 'client-list':
        return <ClientList onNavigate={handlePageChange} />; 
      
      case 'add-client':
        return <AddClient onNavigate={handlePageChange} />; 
      
      case 'update-client':
        return <UpdateClient onNavigate={handlePageChange} />; 
      
      // Supplier Management Pages
      case 'supplier-list':
        return <SupplierList onNavigate={handlePageChange} />;
      
      case 'add-supplier':
        return <AddSupplier onNavigate={handlePageChange} />;
      
      case 'update-supplier':
        return <UpdateSupplier onNavigate={handlePageChange} />;
      
      // Dashboard Pages
      case 'dashboard':
        return <Dashboard onNavigate={handlePageChange} />;

      case 'profile':
        return <Profile />;

      case 'adduser':
        return <AddUser />;
      
        case 'api-dashboard':
          return <ApiDashboard onNavigate={handleProjectNavigate} />;
      case 'project-list':
        return <ProjectList onNavigate={handleProjectNavigate} />;

      case 'project-detail':
        return <ProjectDetail projectId={id} onNavigate={handleProjectNavigate} />;
      
      case 'singleproject':
        // Pass the cloned data to the SingleProject component
        return <SingleProject editProjectId={id} onNavigate={handleProjectNavigate} clonedData={clonedProjectData} />;

      case 'groupproject':
        // Pass the cloned data to the GroupProject component
        return <GroupProject editProjectId={id} onNavigate={handleProjectNavigate} clonedData={clonedProjectData} />;
       
        case 'api-project':
          return <APIsurveyList />;
         case 'question':
        return <QuestionForm />;
      
      case 'prescreen-template':
        return <PreScreenTemplate />;
   

      case 'create-project':
        return (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Project</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div 
                onClick={() => handleProjectNavigate('singleproject')} // Use handleProjectNavigate
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-colors"
              >
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-blue-600">1</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Single Project</h3>
                <p className="text-gray-600">Create a single survey project with one target audience</p>
              </div>
              
              <div 
                onClick={() => handleProjectNavigate('groupproject')} // Use handleProjectNavigate
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-purple-500 hover:bg-purple-50 cursor-pointer transition-colors"
              >
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-purple-600">∞</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Group Project</h3>
                <p className="text-gray-600">Create a group project with multiple child projects</p>
              </div>
            </div>
          </div>
        );
      
      // Library Pages
      case 'question':
        return (
          <div className="text-center py-20">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Question Library</h1>
            <p className="text-gray-600">Coming Soon - Survey question management</p>
          </div>
        );
      
      case 'prescreen-template':
        return (
          <div className="text-center py-20">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Prescreen Templates</h1>
            <p className="text-gray-600">Coming Soon - Template management</p>
          </div>
        );
      
      case 'search':
        return (
          <div className="text-center py-20">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Global Search</h1>
            <p className="text-gray-600">Coming Soon - Advanced search functionality</p>
          </div>
        );
      
      // Report Pages
      case 'project-report':
        return <ReportGenerator />;
      case 'client-report':
        return <ClientReportGenerator />;
      case 'supplier-report':
      case 'group-report':
      case 'daily-progress':
      // case 'project-report-2':
      // case 'tsign-report':
      case 'statistics-report':
      case 'centryloi-report':
        return (
          <div className="text-center py-20">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {pageToRender.split('-').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
              ).join(' ')}
            </h1>
            <p className="text-gray-600">Coming Soon - Advanced reporting interface</p>
          </div>
        );

    
      case 'ad-management':
        return <AdManagement />;
      
      // Support Page
      case 'support':
        return <SupportForm />;
        
      case 'vendorcrm':
        return (
          <div className="text-center py-20">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Vendor CRM</h1>
            <p className="text-gray-600">Coming Soon - Vendor management and CRM</p>
          </div>
        );
      
      case 'revenue':
      default:
        return <RevenueDashboardContent />;
    
    }
  };

  if (!isAuthenticated) {
    return <LandingPage onLogin={handleAppLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen}
        onToggle={handleSidebarToggle}
        activePage={activePage} 
        onPageChange={handlePageChange} 
        onLogout={handleLogout}
      />

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-72' : 'ml-20'}`}>
        <div className="p-6">
          <div className="max-w-7xl mx-auto">
            {renderPageContent()}
          </div>
        </div>
      </div>

      {/* Custom Date Modal */}
      {showCustomDateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold">Select Custom Date Range</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCustomDateModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCustomDateSubmit}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <Router>
      <Toaster richColors position="top-center" />
      <Routes>
        <Route path="/client/update/:id" element={<AppContent />} />
        <Route path="/supplier/update/:id" element={<AppContent />} />
        <Route path="/project/detail/:id" element={<AppContent />} />
        <Route path="/project/singleproject/:id" element={<AppContent />} />
        <Route path="/project/groupproject/:id" element={<AppContent />} />
        <Route path="/prescreen/:projectId/:identifier" element={<PrescreenSurvey />} />
                <Route path="/*" element={<AppContent />} /> 
      </Routes>
    </Router>
  );
}

export default App;

// import React, { useState, useMemo, useEffect } from 'react';
// import { ChevronDown, Calendar } from 'lucide-react';
// import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, useParams } from 'react-router-dom';
// import { Toaster } from 'sonner';
// import moment from 'moment-timezone';

// import LandingPage from './components/LandingPage';

// // Existing Components
// import Sidebar from './components/Sidebar';
// // import RevenueChart from './components/RevenueChart';
// // import DataTable from './components/DataTable';
// // import MonthlyBarChart from './components/MonthlyBarChart';

// import Dashboard from './components/Dashboard';
// import AddUser from './components/AddUser';
// import SingleProject from './components/AddSingleproject';
// import GroupProject from './components/AddGroupproject';
// import AdManagement from './components/AdManagement';

// import { ProjectList } from './components/ProjectList';
// import ProjectDetail from './components/ProjectDetail';
// import Profile from './components/Profile';

// // Client Management Components
// import { ClientList} from './components/ClientList';
// import { AddClient} from './components/AddClient';
// import { UpdateClient } from './components/UpdateClient'; 
// // Supplier Management Components
// import { SupplierList } from './components/SupplierList';
// import { AddSupplier } from './components/AddSupplier';
// import { UpdateSupplier } from './components/UpdateSupplier'; 

// import RevenueDashboardContent from './components/RevenueDashboardContent';

// // // Data and Utils
// // import { revenueData, vendorCostData, timeSeriesData, vendorTimeSeriesData } from './data/data';
// // import { filterDataByPeriod, calculateTotals, getCurrentPeriodLabel } from './utils/dataUtils';

// function AppContent() {
//   // Authentication State
//   const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { id } = useParams();

//   useEffect(() => {
//     if (isAuthenticated && location.pathname === '/') {
//       navigate('/dashboard');
//     }
//   }, [isAuthenticated, navigate, location.pathname]);

//   // Revenue Dashboard States
//   const [selectedPeriod, setSelectedPeriod] = useState('Yearly');
//   const [viewMode, setViewMode] = useState('Revenue');
//   const [showDropdown, setShowDropdown] = useState(false);
//   const [showCustomDateModal, setShowCustomDateModal] = useState(false);
//   // Initialize custom dates based on current EST month, matching RevenueDashboardContent
//   const todayInEST = moment().tz('America/New_York');
//   const firstDayOfCurrentMonthEST = todayInEST.startOf('month').format('YYYY-MM-DD');
//   const lastDayOfCurrentMonthEST = todayInEST.endOf('month').format('YYYY-MM-DD');

//   const [customStartDate, setCustomStartDate] = useState(firstDayOfCurrentMonthEST); // Change this line
//   const [customEndDate, setCustomEndDate] = useState(lastDayOfCurrentMonthEST); 
  
  
//   // Sidebar and Navigation States
//   const [sidebarOpen, setSidebarOpen] = useState(true);
//   const [activePage, setActivePage] = useState(localStorage.getItem('activePage') || 'dashboard');
  
//   useEffect(() => {
//     localStorage.setItem('activePage', activePage);
//   }, [activePage]);

//   const periods = ['Yearly', 'Quarterly', 'Monthly', 'Custom'];

//   const [selectedProjectId, setSelectedProjectId] = useState(null);

//   // const filteredData = useMemo(() => {
//   //   const currentData = viewMode === 'Revenue' ? revenueData : vendorCostData;
//   //   const currentTimeData = viewMode === 'Revenue' ? timeSeriesData : vendorTimeSeriesData;
    
//   //   return filterDataByPeriod(
//   //     currentData, 
//   //     currentTimeData, 
//   //     selectedPeriod, 
//   //     customStartDate, 
//   //     customEndDate
//   //   );
//   // }, [viewMode, selectedPeriod, customStartDate, customEndDate]);

//   // const currentTotal = filteredData.data.reduce((sum, item) => sum + item.value, 0);
//   // const { totalRevenue, totalVendorCost } = calculateTotals(revenueData, vendorCostData);

//   // Revenue Dashboard Handlers
//   const handlePeriodChange = (period) => {
//     if (period === 'Custom') {
//       setShowCustomDateModal(true);
//     } else {
//       setSelectedPeriod(period);
//     }
//     setShowDropdown(false);
//   };

//   const handleCustomDateSubmit = () => {
//     setSelectedPeriod('Custom');
//     setShowCustomDateModal(false);
//   };

//   // Sidebar Handlers
//   const handleSidebarToggle = () => {
//     setSidebarOpen(!sidebarOpen);
//   };

  
//   const handlePageChange = (pageKey, payload = null) => { 
//       setActivePage(pageKey);
//       let path = '';
//       let params = new URLSearchParams();
//       let extractedId = null;

      
//       // if (typeof payload === 'object' && payload !== null && payload._id) {
//       //     extractedId = payload._id;
//       // } else if (typeof payload === 'string') {
//       //     extractedId = payload; 
//       // }

//       if (typeof payload === 'object' && payload !== null) {
//       if (payload.statusFilter) {
//         params.set('status', payload.statusFilter);
//       }
//       if (payload._id) {
//         extractedId = payload._id;
//       }
//     } else if (typeof payload === 'string') {
//       extractedId = payload; 
//     }

//       switch (pageKey) {
//           case 'client-list':
//               path = '/client/list';
//               break;
//           case 'add-client':
//               path = '/client/add';
//               break;
//           case 'update-client':
             
//               path = extractedId ? `/client/update/${extractedId}` : '/client/list'; 
//               break;
//           case 'supplier-list':
//               path = '/supplier/list';
//               break;
//           case 'add-supplier':
//               path = '/supplier/add';
//               break;
//           case 'update-supplier':
              
//               path = extractedId ? `/supplier/update/${extractedId}` : '/supplier/list'; 
//               break;
//           case 'dashboard':
//               path = '/dashboard';
//               break;
//           case 'profile':
//               path = '/profile';
//               break;
//           case 'adduser':
//               path = '/adduser';
//               break;
//          case 'project-list':
//               path = '/project/list';
//               if (payload) {
//                 const params = new URLSearchParams();

//                 const validstatuses = ['all', 'active', 'inactive', 'rfq', 'closed', 'invoiced', 'tracker'];
//                 if (payload.status && validstatuses.includes(payload.status)) {
//                   params.set('status', payload.status);
//                 }

//                 if (payload.search && typeof payload.search === 'string') {
//                   const sanitizedSearch = payload.search.trim();
//                   if (sanitizedSearch && !sanitizedSearch.includes('function')) {
//                     params.set('search', sanitizedSearch);
//                   }
//                 }

//                 if (payload.showOnlyMatch) params.set('showOnlyMatch', 'true');
//                 path += `?${params.toString()}`;
//               }
//               break;
//           case 'create-project':
//               path = '/project/create';
//               break;
//           case 'singleproject':
//               path = '/project/singleproject';
//               break;
//           case 'groupproject':
//               path = '/project/groupproject';
//               break;
//           case 'question':
//               path = '/library/question';
//               break;
//           case 'prescreen-template':
//               path = '/library/prescreen';
//               break;
//           case 'search':
//               path = '/library/search';
//               break;
//           case 'project-report':
//               path = '/report/project';
//               break;
//           case 'client-report':
//               path = '/report/client';
//               break;
//           case 'supplier-report':
//               path = '/report/supplier';
//               break;
//           case 'group-report':
//               path = '/report/group';
//               break;
//           case 'daily-progress':
//               path = '/report/daily';
//               break;
//           case 'project-report-2':
//               path = '/report/project-2';
//               break;
//           case 'tsign-report':
//               path = '/report/tsign';
//               break;
//           case 'statistics-report':
//               path = '/report/statistics';
//               break;
//           case 'router-report':
//               path = '/report/router';
//               break;
//           case 'support':
//               path = '/support';
//               break;
//           case 'ad-management':
//               path = '/ad-management';
//               break;
//           case 'revenue':
//               path = '/revenue';
//               break;
//           case 'api-dashboard':
//               path = '/api-dashboard';
//               break;
//           default:
              
//               path = typeof payload === 'string' ? `/${payload}` : `/${pageKey}`;
//       }
//       navigate(path);
//   };

//   // Login Handler
//   const handleAppLogin = () => {
//     setIsAuthenticated(true);
//     navigate('/dashboard');
//   };

//    const handleLogout = () => {
//     localStorage.removeItem('token');
//     localStorage.removeItem('user');
//     localStorage.removeItem('activePage');
//     localStorage.removeItem('expandedSidebarItems');
//     setIsAuthenticated(false);
//     navigate('/');
//   };

//   // This handler is specifically for project-related navigation where an ID might be involved.
//   const handleProjectNavigate = (pageKey, projectId = null) => {
//     // console.log('🔍 handleProjectNavigate called with page:', pageKey, 'projectId:', projectId);
//     setSelectedProjectId(projectId);
//     setActivePage(pageKey);

//     let path = '';
//     switch(pageKey) {
//       case 'project-detail':
//         path = `/project/detail/${projectId}`;
//         break;
//       case 'singleproject':
//         path = projectId ? `/project/singleproject/${projectId}` : '/project/singleproject';
//         break;
//       case 'groupproject':
//         path = projectId ? `/project/groupproject/${projectId}` : '/project/groupproject';
//         break;
//       case 'create-project':
//         path = '/project/create';
//         break;
//       case 'project-list':
//         path = '/project/list';
//         break;
//       default:
//         path = `/${pageKey.replace(/-/g, '/')}`;
//         break;
//     }
//     // console.log('🔍 handleProjectNavigate: Navigating to:', path);
//     navigate(path);
//   };

//   // Main Page Content Renderer
//   const renderPageContent = () => {
//     const currentPath = location.pathname;
//     let pageToRender = 'dashboard';

    
//     if (currentPath === '/dashboard') pageToRender = 'dashboard';
//     else if (currentPath === '/profile') pageToRender = 'profile';
//     else if (currentPath === '/adduser') pageToRender = 'adduser';
//     else if (currentPath === '/api-dashboard') pageToRender = 'api-dashboard';
//     else if (currentPath.startsWith('/project/list')) pageToRender = 'project-list';
//     else if (currentPath.startsWith('/project/detail/')) pageToRender = 'project-detail';
//     else if (currentPath.startsWith('/project/create')) pageToRender = 'create-project';
//     else if (currentPath.startsWith('/project/singleproject')) pageToRender = 'singleproject';
//     else if (currentPath.startsWith('/project/groupproject')) pageToRender = 'groupproject';
//     else if (currentPath.startsWith('/client/list')) pageToRender = 'client-list';
//     else if (currentPath.startsWith('/client/add')) pageToRender = 'add-client';
//     else if (currentPath.startsWith('/client/update')) pageToRender = 'update-client'; 
//     else if (currentPath.startsWith('/supplier/list')) pageToRender = 'supplier-list';
//     else if (currentPath.startsWith('/supplier/add')) pageToRender = 'add-supplier';
//     else if (currentPath.startsWith('/supplier/update')) pageToRender = 'update-supplier'; 
//     else if (currentPath.startsWith('/library/question')) pageToRender = 'question';
//     else if (currentPath.startsWith('/library/prescreen')) pageToRender = 'prescreen-template';
//     else if (currentPath.startsWith('/library/search')) pageToRender = 'search';
//     else if (currentPath.startsWith('/report/project')) pageToRender = 'project-report';
//     else if (currentPath.startsWith('/report/client')) pageToRender = 'client-report';
//     else if (currentPath.startsWith('/report/supplier')) pageToRender = 'supplier-report';
//     else if (currentPath.startsWith('/report/group')) pageToRender = 'group-report';
//     else if (currentPath.startsWith('/report/daily')) pageToRender = 'daily-progress';
//     else if (currentPath.startsWith('/report/project-2')) pageToRender = 'project-report-2';
//     else if (currentPath.startsWith('/report/tsign')) pageToRender = 'tsign-report';
//     else if (currentPath.startsWith('/report/statistics')) pageToRender = 'statistics-report';
//     else if (currentPath.startsWith('/report/router')) pageToRender = 'router-report';
//     else if (currentPath.startsWith('/support')) pageToRender = 'support';
//     else if (currentPath.startsWith('/ad-management')) pageToRender = 'ad-management';
//     else if (currentPath.startsWith('/revenue')) pageToRender = 'revenue'; 
    
//     if (currentPath === '/' && isAuthenticated) {
//         pageToRender = 'dashboard';
//     }

//     switch (pageToRender) {
//       // Client Management Pages
//       case 'client-list':
//         return <ClientList onNavigate={handlePageChange} />; 
      
//       case 'add-client':
//         return <AddClient onNavigate={handlePageChange} />; 
      
//       case 'update-client':
//         return <UpdateClient onNavigate={handlePageChange} />; 
      
//       // Supplier Management Pages
//       case 'supplier-list':
//         return <SupplierList onNavigate={handlePageChange} />;
      
//       case 'add-supplier':
//         return <AddSupplier onNavigate={handlePageChange} />;
      
//       case 'update-supplier':
//         return <UpdateSupplier onNavigate={handlePageChange} />;
      
//       // Dashboard Pages
//       case 'dashboard':
//         return <Dashboard onNavigate={handlePageChange} />;

//       case 'profile':
//         return <Profile />;

//       case 'adduser':
//         return <AddUser />;
      
//       case 'api-dashboard':
//         return (
//           <div className="text-center py-20">
//             <h1 className="text-3xl font-bold text-gray-900 mb-4">API Dashboard</h1>
//             <p className="text-gray-600">Coming Soon - API monitoring and analytics</p>
//           </div>
//         );
      
//       case 'project-list':
//         return <ProjectList onNavigate={handleProjectNavigate} />;

//       case 'project-detail':
//         // console.log('🔍 Rendering ProjectDetail. ID from useParams:', id);
       
//         return <ProjectDetail projectId={id} onNavigate={handleProjectNavigate} />;
      
//       // case 'singleproject':
//       //   return <SingleProject projectId={id} onNavigate={handleProjectNavigate} />;

//       // case 'groupproject':
//       //   return <GroupProject projectId={id} onNavigate={handleProjectNavigate} />;
//       case 'singleproject':
//   return <SingleProject editProjectId={id} onNavigate={handleProjectNavigate} />;

// case 'groupproject':
//   return <GroupProject editProjectId={id} onNavigate={handleProjectNavigate} />;

//       case 'create-project':
//         return (
//           <div className="bg-white rounded-lg shadow-sm border p-6">
//             <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Project</h1>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div 
//                 onClick={() => setActivePage('singleproject')}
//                 className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-colors"
//               >
//                 <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                   <span className="text-2xl font-bold text-blue-600">1</span>
//                 </div>
//                 <h3 className="text-lg font-semibold text-gray-900 mb-2">Single Project</h3>
//                 <p className="text-gray-600">Create a single survey project with one target audience</p>
//               </div>
              
//               <div 
//                 onClick={() => setActivePage('groupproject')}
//                 className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-purple-500 hover:bg-purple-50 cursor-pointer transition-colors"
//               >
//                 <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                   <span className="text-2xl font-bold text-purple-600">∞</span>
//                 </div>
//                 <h3 className="text-lg font-semibold text-gray-900 mb-2">Group Project</h3>
//                 <p className="text-gray-600">Create a group project with multiple child projects</p>
//               </div>
//             </div>
//           </div>
//         );
      
//       // Library Pages
//       case 'question':
//         return (
//           <div className="text-center py-20">
//             <h1 className="text-3xl font-bold text-gray-900 mb-4">Question Library</h1>
//             <p className="text-gray-600">Coming Soon - Survey question management</p>
//           </div>
//         );
      
//       case 'prescreen-template':
//         return (
//           <div className="text-center py-20">
//             <h1 className="text-3xl font-bold text-gray-900 mb-4">Prescreen Templates</h1>
//             <p className="text-gray-600">Coming Soon - Template management</p>
//           </div>
//         );
      
//       case 'search':
//         return (
//           <div className="text-center py-20">
//             <h1 className="text-3xl font-bold text-gray-900 mb-4">Global Search</h1>
//             <p className="text-gray-600">Coming Soon - Advanced search functionality</p>
//           </div>
//         );
      
//       // Report Pages
//       case 'project-report':
//       case 'client-report':
//       case 'supplier-report':
//       case 'group-report':
//       case 'daily-progress':
//       case 'project-report-2':
//       case 'tsign-report':
//       case 'statistics-report':
//       case 'router-report':
//         return (
//           <div className="text-center py-20">
//             <h1 className="text-3xl font-bold text-gray-900 mb-4">
//               {pageToRender.split('-').map(word => 
//                 word.charAt(0).toUpperCase() + word.slice(1)
//               ).join(' ')}
//             </h1>
//             <p className="text-gray-600">Coming Soon - Advanced reporting interface</p>
//           </div>
//         );

    
//       case 'ad-management':
//         return <AdManagement />;
      
//       // Support Page
//       case 'support':
//         return (
//           <div className="text-center py-20">
//             <h1 className="text-3xl font-bold text-gray-900 mb-4">Support Center</h1>
//             <p className="text-gray-600">Coming Soon - Help documentation and support</p>
//           </div>
//         );
      
//       case 'revenue':
//       default:
//         return <RevenueDashboardContent />;
    
//     }
//   };

//   if (!isAuthenticated) {
//     return <LandingPage onLogin={handleAppLogin} />;
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 flex">
//       {/* Sidebar */}
//       <Sidebar 
//         isOpen={sidebarOpen}
//         onToggle={handleSidebarToggle}
//         activePage={activePage} 
//         onPageChange={handlePageChange} 
//         onLogout={handleLogout}
//       />

//       {/* Main Content */}
//       <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-72' : 'ml-20'}`}>
//         <div className="p-6">
//           <div className="max-w-7xl mx-auto">
//             {renderPageContent()}
//           </div>
//         </div>
//       </div>

//       {/* Custom Date Modal */}
//       {showCustomDateModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white rounded-lg p-6 w-96">
//             <div className="flex items-center gap-2 mb-4">
//               <Calendar className="w-5 h-5 text-blue-600" />
//               <h3 className="text-lg font-semibold">Select Custom Date Range</h3>
//             </div>
            
//             <div className="space-y-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
//                 <input
//                   type="date"
//                   value={customStartDate}
//                   onChange={(e) => setCustomStartDate(e.target.value)}
//                   className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               </div>
              
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
//                 <input
//                   type="date"
//                   value={customEndDate}
//                   onChange={(e) => setCustomEndDate(e.target.value)}
//                   className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               </div>
//             </div>
            
//             <div className="flex gap-3 mt-6">
//               <button
//                 onClick={() => setShowCustomDateModal(false)}
//                 className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleCustomDateSubmit}
//                 className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
//               >
//                 Apply
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// function App() {
//   return (
//     <Router>
//       <Toaster richColors position="top-center" />
//       <Routes>
//         <Route path="/client/update/:id" element={<AppContent />} />
//         <Route path="/supplier/update/:id" element={<AppContent />} />
//         <Route path="/project/detail/:id" element={<AppContent />} />
//         <Route path="/project/singleproject/:id" element={<AppContent />} />
//         <Route path="/project/groupproject/:id" element={<AppContent />} />
//         <Route path="/*" element={<AppContent />} /> 
//       </Routes>
//     </Router>
//   );
// }

// export default App;
```
