# Untitled

prescreensection.jsx component

```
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

add PrescreenSurvey.jsx 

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

app.jsx

```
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
```

projects.js model

```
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
  // In your existing Project model (models/Project.js), add this field:

  preScreenConfig: {
    enabled: { type: Boolean, default: false },
    templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'PreScreenTemplate' },
    templateName: { type: String },
    redirectAfterSubmission: { type: Boolean, default: true }
  },
// Add this for storing pre-screen responses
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

models/prescreenResponse.js

```
// models/PrescreenResponse.js
const mongoose = require('mongoose');

const prescreenResponseSchema = new mongoose.Schema({
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true,
    index: true 
  },
  templateId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'PreScreenTemplate', 
    required: true 
  },
  identifier: { 
    type: String, 
    required: true,
    index: true 
  },
  supplierCode: String,
  responses: [{
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true
    },
    questionTitle: String, 
    answer: mongoose.Schema.Types.Mixed, 
    page: Number 
  }],
  currentPage: { type: Number, default: 1 },
  totalPages: { type: Number, required: true },
  isComplete: { type: Boolean, default: false },
  completedAt: Date,
  startedAt: { type: Date, default: Date.now },
  redirectedToSurvey: { type: Boolean, default: false },
  ipAddress: String,
  userAgent: String,
  isTest: { type: Boolean, default: false }
}, {
  timestamps: true
});

// Compound index for efficient lookups
prescreenResponseSchema.index({ projectId: 1, identifier: 1 });
prescreenResponseSchema.index({ projectId: 1, isComplete: 1 });

module.exports = mongoose.model('PrescreenResponse', prescreenResponseSchema);
```

routes/index.js

```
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

// ADD THIS LINE - it's missing!
router.use('/tolunaapi', require('./tolunaapi'));

router.use('/toluna', require('./toluna')); 
router.use('/pre-screen-templates', require('./preScreenTemplateRoutes'));
// router.use('/prescreen', require('./prescreenRoutes'));
router.use('/prescreen', require('./prescreen'));// router.use('/prescreen', require('./prescreenRoutes'));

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
      '/api/tolunaapi',  // This should be here
      '/api/toluna',
      '/api/prescreen',
      '/api/test'
    ]
  });
});

module.exports = router;
```

routes/prescreen.js

```
// routes/prescreen.js
const express = require('express');
const router = express.Router();
const { Project } = require('../models/Project');
const PreScreenTemplate = require('../models/PreScreenTemplate');
const Question = require('../models/Question');
const crypto = require('crypto');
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
// In your prescreen POST route, replace the complex redirect logic with this:
// Simple prescreen POST route:
router.post('/:projectId/:identifier/submit', async (req, res) => {
    try {
      const { projectId } = req.params;
      const { responses, isTest } = req.body;
  
      const project = await Project.findById(projectId);
      
      // Save prescreen response
      // ... existing save code ...
  
      // SIMPLE: Just use the project's survey links directly
      const surveyUrl = isTest ? project.surveyLinks.testLink : project.surveyLinks.liveLink;
  
      res.json({
        success: true,
        data: {
          message: 'PreScreen completed successfully',
          redirectUrl: surveyUrl
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: error.message } });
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

updated projects route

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
// routes/project.js - Add this endpoint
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

api.js of frontend

```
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
