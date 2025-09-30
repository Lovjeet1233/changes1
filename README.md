# Untitled

backend/prescreen.js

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
    
    // Enforce required data from prescreen; do not use mock defaults
    if (!memberData.dob || !memberData.postal) {
      return { success: false, error: 'Missing required prescreen fields: dob and postal' };
    }

    const finalMemberData = {
      PartnerGUID: panelGuid,
      MemberCode: memberCode,
      BirthDate: memberData.dob,
      PostalCode: memberData.postal,
      IsActive: true,
      IsTest: !!memberData.isTest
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

// Resolve a terminate URL for this project from mapped suppliers
const getProjectTerminateUrl = (project, identifier, isTest) => {
  try {
    if (!project || !Array.isArray(project.suppliers) || project.suppliers.length === 0) {
      const baseUrl = process.env.BASE_URL || 'http://localhost:5001';
      if (project && identifier) {
        return `${baseUrl}/Campaign?transaction_end=20&zid=${identifier}&pid=${project._id}${isTest ? '&test=true' : ''}`;
      }
      return '';
    }
    // Prefer suppliers with dynamic redirects if provided
    for (const s of project.suppliers) {
      if (s.redirectType === 'dynamic' && s.dynamicRedirects && s.dynamicRedirects.terminateUrl) {
        return s.dynamicRedirects.terminateUrl.replace('[identifier]', identifier || '');
      }
    }
    // Fallback to first available static terminateUrl
    for (const s of project.suppliers) {
      if (s.terminateUrl) return s.terminateUrl.replace('[identifier]', identifier || '');
    }
    const baseUrl = process.env.BASE_URL || 'http://localhost:5001';
    return `${baseUrl}/Campaign?transaction_end=20&zid=${identifier || ''}&pid=${project._id}${isTest ? '&test=true' : ''}`;
  } catch (e) {
    const baseUrl = process.env.BASE_URL || 'http://localhost:5001';
    if (project && identifier) {
      return `${baseUrl}/Campaign?transaction_end=20&zid=${identifier}&pid=${project._id}${isTest ? '&test=true' : ''}`;
    }
    return '';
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
      
      // Attach isTest flag to memberData for Toluna
      memberData.isTest = isTest === true || isTest === 'true';

      // Block proceeding if required data missing (no mock defaults)
      if (!memberData.dob || !memberData.postal) {
        const terminateUrl = getProjectTerminateUrl(project, identifier, memberData.isTest);
        if (terminateUrl) {
          return res.json({ success: true, data: { redirectUrl: terminateUrl, reason: 'terminate_missing_fields' } });
        }
        return res.status(400).json({ success: false, error: { message: 'Missing required prescreen fields: dob and postal' } });
      }
      
      // Step 1: Register member with prescreen data
      const registrationResult = await registerTolunaMember(memberCode, panelGuid, project.country, memberData);
      if (!registrationResult.success) {
        const terminateUrl = getProjectTerminateUrl(project, identifier, memberData.isTest);
        if (terminateUrl) {
          return res.json({ success: true, data: { redirectUrl: terminateUrl, reason: 'terminate_registration_error' } });
        }
        return res.status(502).json({ success: false, error: { message: 'Failed to register member: ' + registrationResult.error } });
      }

      // Step 2: Add demographics
      const demographicsResult = await updateMemberDemographics(memberCode, panelGuid, memberData);
      if (!demographicsResult.success) {
        console.warn('Demographics update failed:', demographicsResult.error);
      }

      // Step 3: Generate invite URL
      const inviteResult = await generateSurveyInvite(memberCode, quotaId, panelGuid);
      if (!inviteResult.success) {
        const terminateUrl = getProjectTerminateUrl(project, identifier, memberData.isTest);
        if (terminateUrl) {
          return res.json({ success: true, data: { redirectUrl: terminateUrl, reason: 'terminate_invite_error' } });
        }
        return res.status(502).json({ success: false, error: { message: 'Failed to generate invite: ' + inviteResult.error } });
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

projects.js

```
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
    // Block accidental use in production or without explicit test flag
    if (process.env.NODE_ENV === 'production' || !(test === 'true' || test === true)) {
      return res.status(403).json({ error: 'Disabled in this environment. Use prescreen flow.' });
    }
    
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

server.js

```
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const path = require('path');
const authRoutes = require('./routes/auth');
const startScheduledJobs = require('./jobs/sessionCleanupJob');
const cron = require('node-cron'); 
const prescreenRoutes = require('./routes/prescreen');

const { updateSupplierAggregatedMetricsInDb } = require('./jobs/supplierAggregationService'); 
const { updateClientAggregatedClicksInDb } = require('./jobs/clientAggregationService');

const app = express();

app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

app.set('trust proxy', 2);

app.use((req, res, next) => {
  console.log('Client IP:', req.ip);
  console.log('X-Real-IP:', req.headers['x-real-ip']);
  console.log('X-Forwarded-For:', req.headers['x-forwarded-for']);
  next();
});

app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://localhost:5173', 
    'http://127.0.0.1:5173', 
    'http://127.0.0.1:3000',
    'http://localhost:5001'

  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE','PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.options('*', cors());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/zephyr-project-management', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('MongoDB connected successfully!');
  
  startScheduledJobs(); 

  cron.schedule('*/10 * * * *', () => { 
    console.log('[CRON JOB - Supplier Aggregation] Running scheduled update...');
    updateSupplierAggregatedMetricsInDb();
  }, {
    scheduled: true,
    timezone: "Asia/Kolkata" 
  });
  
  console.log('[CRON JOB - Supplier Aggregation] Running initial update on startup...');
  updateSupplierAggregatedMetricsInDb();

  
  cron.schedule('*/20 * * * *', () => { 
    console.log('[CRON JOB - Client Aggregation] Running scheduled update...');
    updateClientAggregatedClicksInDb();
  }, {
    scheduled: true,
    timezone: "Asia/Kolkata" 
  });
  
  console.log('[CRON JOB - Client Aggregation] Running initial update on startup...');
  updateClientAggregatedClicksInDb();

})
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1); 
});

require('./models'); 

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public'))); 

app.use('/api', require('./routes')); 
app.use('/api/auth', authRoutes); 
app.use('/Campaign', require('./routes/campaign')); 
app.use('/survey', require('./routes/surveyHandler')); 

app.get('/api/utils/countries', (req, res) => {
  const countries = [
    "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina",
    "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados",
    "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina",
    "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia",
    "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros",
    "Congo (Congo-Brazzaville)", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
    "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic",
    "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini",
    "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana",
    "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Honduras",
    "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy",
    "Ivory Coast", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait",
    "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein",
    "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta",
    "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco",
    "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal",
    "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia",
    "Norway", "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay",
    "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda",
    "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino",
    "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone",
    "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa",
    "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden",
    "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo",
    "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda",
    "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan",
    "Vanuatu", "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
  ].sort();
  res.json(countries);
});

app.get('/api/utils/languages', (req, res) => {
  const languages = [
    "Arabic", "Bengali", "Chinese", "Dutch", "English", "French", "German", "Gujarati", "Hebrew",
    "Hindi", "Indonesian", "Italian", "Japanese", "Kannada", "Korean", "Malay", "Malayalam",
    "Mandarin", "Marathi", "Nepali", "Norwegian", "Pashto", "Persian", "Polish", "Portuguese",
    "Punjabi", "Romanian", "Russian", "Sindhi", "Sinhala", "Spanish", "Swahili", "Swedish",
    "Tagalog", "Tamil", "Telugu", "Thai", "Turkish", "Ukrainian", "Urdu", "Vietnamese"
  ].sort();
  res.json(languages);
});

app.get('/api/utils/currencies', (req, res) => {
  const currencies = [
    { code: 'USD', name: 'US Dollar' },
    { code: 'EUR', name: 'Euro' },
    { code: 'INR', name: 'Indian Rupee' },
    { code: 'GBP', name: 'British Pound' },
    { code: 'JPY', name: 'Japanese Yen' },
    { code: 'CNY', name: 'Chinese Yuan' },
    { code: 'AUD', name: 'Australian Dollar' },
    { code: 'CAD', name: 'Canadian Dollar' },
    { code: 'CHF', name: 'Swiss Franc' },
    { code: 'SEK', name: 'Swedish Krona' },
    { code: 'NZD', name: 'New Zealand Dollar' },
    { code: 'SGD', name: 'Singapore Dollar' },
    { code: 'HKD', name: 'Hong Kong Dollar' },
    { code: 'ZAR', name: 'South African Rand' },
    { code: 'BRL', name: 'Brazilian Real' },
    { code: 'RUB', name: 'Russian Ruble' },
    { code: 'MXN', name: 'Mexican Peso' },
    { code: 'IDR', name: 'Indonesian Rupiah' },
    { code: 'TRY', name: 'Turkish Lira' },
    { code: 'KRW', name: 'South Korean Won' },
    { code: 'AED', name: 'UAE Dirham' },
    { code: 'SAR', name: 'Saudi Riyal' },
    { code: 'EGP', name: 'Egyptian Pound' },
    { code: 'THB', name: 'Thai Baht' },
    { code: 'MYR', name: 'Malaysian Ringgit' }
  ].sort((a, b) => a.name.localeCompare(b.name));
  res.json(currencies);
});

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    routes: {
      api: '/api/*',
      campaign: '/Campaign',
      survey: '/survey', 
      health: '/health'
    }
  });
});

app.get('/test-ads', async (req, res) => {
  try {
    const Advertisement = require('./models/Advertisement');
    const count = await Advertisement.countDocuments();
    res.json({ success: true, message: 'Advertisement model working', totalAds: count });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/debug/test-ad', async (req, res) => {
  try {
    console.log('🧪 Testing Advertisement model...');
    const Advertisement = require('./models/Advertisement');
    const testAd = {
      name: 'Debug Test Ad',
      type: 'banner',
      placement: 'top',
      targetPages: ['complete'], 
      content: {
        title: 'Test Advertisement',
        description: 'This is a debug test ad',
        link: 'https://example.com',
        cta: 'Click Me'
      },
      schedule: {
        startDate: new Date(),
        isActive: true
      },
      pricing: {
        model: 'cpc', 
        rate: 0.50
      }
    };
    const savedAd = await Advertisement.create(testAd);
    // console.log('✅ Test ad created:', savedAd._id);
    const totalAds = await Advertisement.countDocuments();
    res.json({ success: true, message: 'Advertisement test successful', testAdId: savedAd._id, totalAdsInDB: totalAds });
  } catch (error) {
    console.error('❌ Advertisement test failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});
app.use('/api/prescreen', prescreenRoutes);

// Add this route directly in server.js for now
app.get('/api/projects/survey/start', async (req, res) => {
  try {
    const { pid, qid, test } = req.query;
    // Block accidental use in production or without explicit test flag
    if (process.env.NODE_ENV === 'production' || !(test === 'true' || test === true)) {
      return res.status(403).json({ error: 'Disabled in this environment. Use prescreen flow.' });
    }
    
    if (!pid || !qid) {
      return res.status(400).json({ error: 'Project ID and Quota ID required' });
    }

    const { Project } = require('./models/Project');
    const project = await Project.findById(pid);
    
    if (!project || !project.tolunaConfig) {
      return res.status(404).json({ error: 'Project not found or missing Toluna config' });
    }

    const memberCode = `MEMBER_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const panelGuid = project.tolunaConfig.panelGuid;
    const quotaId = project.tolunaConfig.quotaId;

    const axios = require('axios');
    
    // Register member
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

    // Add demographics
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

    // Generate invite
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
    res.status(500).json({ error: 'Failed to start survey: ' + error.message });
  }
});
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'API Route not found', 
    path: req.originalUrl,
    method: req.method
  });
});

// app.use(express.static(path.join(__dirname, '..', 'main-frontend', 'dist')));
// app.get('*', (req, res) => {
//   res.sendFile(path.join(__dirname, '..', 'main-frontend', 'dist', 'index.html'));
// });

// --- Global Error Handler ---
app.use((error, req, res, next) => {
  console.error('Global Server Error:', error); 
  res.status(error.status || 500).json({ 
    success: false,
    error: 'Internal server error',
    message: error.message || 'An unexpected error occurred.' 
  });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  // console.log(`Frontend served from: ${path.join(__dirname, '..', 'main-frontend', 'dist')}`);
  // console.log(`Access dashboard (frontend): http://localhost:${PORT}`);
  // console.log(`Test Survey endpoint (backend): http://localhost:${PORT}/survey`); 
  // console.log(`Campaign endpoint (backend): http://localhost:${PORT}/Campaign`);
});

```

```java
PrescreenSurvey.jsx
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

      // Redirect if backend provided a redirectUrl (terminate or invite), regardless of success flag
      if (result?.data?.redirectUrl) {
        window.location.href = result.data.redirectUrl;
        return;
      }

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
