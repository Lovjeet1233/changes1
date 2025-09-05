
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


const fetchTemplates = async () => {
  setLoadingTemplates(true);
  try {
    const response = await apiCall(() => preScreenTemplateAPI.getTemplates());
    if (response.success) {
      setTemplates(response.data);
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
          const testUrl = `/prescreen/${projectId}/test_user_123?test=true`;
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
    {project.preScreenConfig?.enabled && (
      <div className="mt-8 p-6 bg-white rounded-lg border border-gray-200">
        <h4 className="text-lg font-semibold text-gray-800 mb-4">Pre-Screen Analytics</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">0</div>
            <div className="text-sm text-blue-600 font-medium">Started</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">0</div>
            <div className="text-sm text-green-600 font-medium">Completed</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">0%</div>
            <div className="text-sm text-yellow-600 font-medium">Completion Rate</div>
          </div>
        </div>
      </div>
    )}
  </div>
)}
            </div>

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


// import React, { useState, useEffect, useMemo } from 'react';
// import { Edit, Copy, RefreshCw, Download, Eye, Settings, Plus, Trash2 } from 'lucide-react';
// import { projectAPI, apiCall, clientAPI } from '../api';
// import { toast } from 'sonner';
// const colors = [
//   '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
//   '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
// ];
// const ProjectDetail = ({ projectId, onNavigate }) => {
//     const [project, setProject] = useState(null);
//     const [loading, setLoading] = useState(true);
//     const [activeTab, setActiveTab] = useState('detail');
    
//     const [openForMapping, setOpenForMapping] = useState(true);
//     const [showAddSupplier, setShowAddSupplier] = useState(false);
//     const [showEditSupplierForm, setShowEditSupplierForm] = useState(false);
//     const [supplierToEdit, setSupplierToEdit] = useState(null);
//     const [showSupplierRedirectsModal, setShowSupplierRedirectsModal] = useState(false); 
//     const [supplierForRedirectsView, setSupplierForRedirectsView] = useState(null);
//     const [suppliers, setSuppliers] = useState([]);
//     const [loadingSuppliers, setLoadingSuppliers] = useState(false);
//     const [clientDataMap, setClientDataMap] = useState({});
//     const [recentSessions, setRecentSessions] = useState([]);
//   const [loadingSessions, setLoadingSessions] = useState(true);
//   const [errorSessions, setErrorSessions] = useState(null);
//   const getDisplayStatus = (status) => {
//   const statusMap = {
//     active: 'Active',
//     inactive: 'InActive',
//     rfq: 'RFQ',
//     closed: 'Closed',
//     invoiced: 'Invoiced',
//     tracker: 'Tracker'
//   };
//   return statusMap[status?.toLowerCase()] || 'Active';
// };
// const [projectStatus, setProjectStatus] = useState(
//   getDisplayStatus(project?.status)
// );


   
    
//     const [currentSupplierFormData, setCurrentSupplierFormData] = useState({ 
//         supplierCode: '',
//         supplierName: '',
//         quota: 0,
//         clickQuota: 0,
//         cpi: 0,
//         supplierProjectId: '',
//         supplierUrl: '', 
//         testLink: false,
//         allowTraffic: true, 
//         security: false,
//         reAttempt: false,
//         api: false
//     });

    
//     useEffect(() => {
//         if (projectId) {
//             loadInitialData(); 
//             loadSuppliers(); 
//         }
//     }, [projectId]);


     
//     const loadInitialData = async () => {
//         setLoading(true);
//         try {
            
//             const clientsResult = await apiCall(clientAPI.getClients);
//             if (clientsResult.success) {
//                 const newClientDataMap = {};
//                 clientsResult.data.data.forEach(client => {
//                     newClientDataMap[client._id] = {
//                         clientName: client.clientName,
//                         clientCode: client.clientCode
//                     };
//                 });
//                 setClientDataMap(newClientDataMap);
//             } else {
//                 console.error('Failed to load client names for map:', clientsResult.error);
//                 toast.error('Failed to load client details.');
//             }

            
//             const projectResult = await apiCall(projectAPI.getProject, projectId);
            
//             if (projectResult.success) {
//                 setProject(projectResult.data.data);
//                 setProjectStatus(projectResult.data.data.status || 'Active');
//                 setOpenForMapping(projectResult.data.data.openForMapping !== undefined ? projectResult.data.data.openForMapping : true);
//             } else {
//                 console.error('Failed to load project:', projectResult.error);
//                 toast.error('Failed to load project: ' + (projectResult.error?.message || 'Unknown error'));
//             }
//         } catch (error) {
//             console.error('Error in loadInitialData:', error);
//             toast.error('An error occurred while loading data: ' + error.message);
//         } finally {
//             setLoading(false);
//         }
//     };


//     const loadProject = async () => {
//         if (!projectId) {
           
//             setLoading(false);
//             return;
//         }

       
//         setLoading(true);

//         const result = await apiCall(projectAPI.getProject, projectId);
//         if (result.success) {
           
//             setProject(result.data.data);
//             setProjectStatus(result.data.data.status || 'Active');
//         } else {
//             console.error('Failed to load project:', result.error);
//         }
//         setLoading(false);
//     };

//        useEffect(() => {
//     const fetchRecentSessions = async () => {
//       if (!project?._id) return;

//       setLoadingSessions(true);
//       setErrorSessions(null);
//       try {
//         // projectAPI.getRecentSessions returns the raw axios promise, so we catch its errors here.
//         const response = await projectAPI.getRecentSessions(project._id);
//         // Assuming the backend response directly contains { success: true, data: [...] }
//         if (response.data.success) { // Access response.data.success from axios response
//           setRecentSessions(response.data.data); // Access response.data.data from axios response
//         } else {
//           // This branch would be hit if axios returns 200 OK but the backend
//           // sends { success: false, message: "..." }
//           setErrorSessions(response.data.message || 'Failed to fetch recent sessions');
//         }
//       } catch (err) {
//         // This catch block will now correctly receive the AxiosError object.
//         // Use the handleAPIError utility to parse it into a user-friendly message.
//         const errorInfo = handleAPIError(err);
//         setErrorSessions(errorInfo.message); // Set the error message for display
//         console.error("Error fetching recent sessions:", errorInfo); // Log the parsed error
//       } finally {
//         setLoadingSessions(false);
//       }
//     };

//     fetchRecentSessions();
//   }, [project?._id]); 

//   // Add this in your ProjectReportTab component
// const handleExportReport = async () => {
//   try {
//     const response = await fetch(`http://localhost:5001/api/projects/${projectId}/export-report`, {
//       method: 'GET',
//       headers: {
//         'Authorization': `Bearer ${localStorage.getItem('token')}`
//       }
//     });

//     if (!response.ok) throw new Error('Export failed');
    
//     // Create download link
//     const blob = await response.blob();
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `${project.projectCode}_Report.xlsx`;
//     document.body.appendChild(a);
//     a.click();
//     a.remove();
    
//   } catch (error) {
//     console.error('Export error:', error);
//     toast.error('Failed to export report');
//   }
// };

//   // Helper to format date strings
//   const formatDate = (dateString) => {
//     if (!dateString) return 'N/A';
//     const date = new Date(dateString);
//     return date.toLocaleString(); // Or use a more specific format like 'YYYY-MM-DD HH:mm:ss'
//   };

//     const loadSuppliers = async () => {
//         setLoadingSuppliers(true);
//         try {
//             const response = await fetch('http://localhost:5001/api/suppliers');
//             const result = await response.json();
            
//             if (result.success) {
//                 setSuppliers(result.data || []);
                
//             } else {
               
//                 setSuppliers([]);
//                 toast.error('Failed to load suppliers for dropdown: ' + (result.error?.message || 'Unknown error'));
//             }
//         } catch (error) {
           
//             setSuppliers([]);
//             toast.error('Error loading suppliers: ' + error.message);
//         }
//         setLoadingSuppliers(false);
//     };

//     const handleUpdate = () => {
//         loadProject();
//     };

//     const handleStatusUpdate = async () => {
//         if (!projectId) return;

//         const result = await apiCall(projectAPI.updateProject, projectId, { status: projectStatus.toLowerCase() });
//         if (result.success) {
//             setProject(prev => ({ ...prev, status: projectStatus.toLowerCase() }));
//             toast.success('Project status updated successfully!');
//         } else {
//             toast.error('Failed to update status: ' + (result.error?.message || 'Unknown error'));
//         }
//     };

//     const handleRegenerateLinks = async () => {
//         if (!projectId) return;

//         const result = await apiCall(projectAPI.regenerateLinks, projectId);
//         if (result.success) {
//             loadProject();
//             toast.success('Links regenerated successfully!');
//         } else {
//             toast.error('Failed to regenerate links: ' + (result.error?.message || 'Unknown error'));
//         }
//     };

//     const handleEditProject = () => {
        
//         if (!project || !projectId) {
//             return;
//         }

//         if (project.projectType === 'single') {
//             onNavigate('singleproject', projectId);
//         } else if (project.projectType === 'group') {
//             onNavigate('groupproject', projectId);
//         } else {
//             console.error('Unknown project type:', project.projectType);
//             toast.error('Unknown project type. Cannot edit.');
//         }
//     };

//        // Calculate allowed tabs based on project status
//     const allowedTabs = useMemo(() => {
//         const baseTabs = [
//             { id: 'detail', label: 'Project Detail' },
//             { id: 'survey', label: 'Survey Link' }
//         ];
        
//         // Only include these tabs if status is not RFQ
//         if (projectStatus?.toLowerCase() !== 'rfq') {
//             baseTabs.push(
//                 { id: 'supplier', label: 'Supplier Mapping' },
//                 { id: 'report', label: 'Project Report' }
//             );
//         }
        
//         return baseTabs;
//     }, [projectStatus]);

//     // Reset active tab if current tab is not allowed
//     useEffect(() => {
//         if (!allowedTabs.some(tab => tab.id === activeTab)) {
//             setActiveTab('detail');
//         }
//     }, [allowedTabs, activeTab]);

//         // Updated handleAddSupplier function
// const handleAddSupplier = async (formData) => {
//   if (!projectId) return;

//   if (!formData.supplierId || formData.quota <= 0 || formData.cpi <= 0) {
//     toast.error('Please select a supplier, and fill in quota and CPI (must be greater than 0)');
//     return;
//   }

//   try {
//     const response = await fetch(`http://localhost:5001/api/projects/${projectId}/suppliers`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify({
//         supplierId: formData.supplierId, // Master supplier ID
//         quota: formData.quota,
//         clickQuota: formData.clickQuota,
//         cpi: formData.cpi,
//         supplierProjectId: formData.supplierProjectId,
//         testLink: formData.testLink,
//         allowTraffic: formData.allowTraffic,
//         security: formData.security,
//         reAttempt: formData.reAttempt,
//         api: formData.api
//       })
//     });

//     const result = await response.json();

//     if (result.success) {
//       loadInitialData();
//       setShowAddSupplier(false);
//       toast.success('Supplier added successfully!');
//     } else {
//       toast.error('Failed to add supplier: ' + (result.error?.message || result.error || 'Unknown error'));
//     }
//   } catch (error) {
//     console.error('Error adding supplier:', error);
//     toast.error('Failed to add supplier: ' + error.message);
//   }
// };
    
//     const handleUpdateSupplier = async (formData) => { 
//         if (!projectId || !supplierToEdit) return;

//         if (!formData.supplierName || formData.quota <= 0 || formData.cpi <= 0) {
//             toast.error('Please fill in supplier name, quota, and CPI (must be greater than 0)');
//             return;
//         }

//         const updatedSuppliers = project.suppliers.map(sup => 
//             sup._id === supplierToEdit._id ? { ...formData, _id: sup._id } : sup
//         );

//         try {
//             const result = await apiCall(projectAPI.updateProject, projectId, {
//                 suppliers: updatedSuppliers 
//             });

//             if (result.success) {
//                 loadInitialData(); 
//                 setShowEditSupplierForm(false); 
//                 setSupplierToEdit(null); 
//                 toast.success('Supplier updated successfully!');
//             } else {
//                 toast.error('Failed to update supplier: ' + (result.error?.message || 'Unknown error'));
//             }
//         } catch (error) {
//             console.error('Error updating supplier:', error);
//             toast.error('Error updating supplier: ' + error.message);
//         }
//     };

//     const copyToClipboard = (text) => {
//         navigator.clipboard.writeText(text);
//         toast.success('Link copied to clipboard!');
//     };

        
//     const getStatusDotColorClass = (status) => {
//         switch (status.toLowerCase()) {
//           case 'active':
//             return 'bg-green-500';
//           case 'inactive':
//             return 'bg-yellow-500';
//           case 'rfq':
//             return 'bg-sky-500';
//           case 'closed':
//             return 'bg-red-500';
//           case 'invoiced':
//             return 'bg-purple-500';
//           case 'tracker':
//             return 'bg-gray-500';
//           default:
//             return 'bg-black'; 
//         }
//       };
    
      
//       const getStatusTextColorClass = (status) => {
//         switch (status.toLowerCase()) {
//           case 'active':
//             return 'text-green-800';
//           case 'inactive':
//             return 'text-yellow-800';
//           case 'rfq':
//             return 'text-sky-800';
//           case 'closed':
//             return 'text-red-800';
//           case 'invoiced':
//             return 'text-purple-800';
//           case 'tracker':
//             return 'text-gray-800';
//           default:
//             return 'text-black'; 
//         }
//       };

      
//     const handleToggleSupplierProperty = async (supplierIndex, propertyKey, currentValue) => {
//         const supplierToUpdate = project.suppliers[supplierIndex];
//         const newPropertyValue = !currentValue; 

//         toast.info(`Do you really want to change '${propertyKey}' to '${String(newPropertyValue)}' for supplier '${supplierToUpdate.supplierName}'?`, {
//             action: {
//                 label: 'Confirm',
//                 onClick: async () => {
//                     const updatedSuppliers = [...project.suppliers];
//                     updatedSuppliers[supplierIndex] = {
//                         ...supplierToUpdate,
//                         [propertyKey]: newPropertyValue
//                     };

//                     try {
//                         const result = await apiCall(projectAPI.updateProject, projectId, {
//                             suppliers: updatedSuppliers 
//                         });

//                         if (result.success) {
//                             setProject(prev => ({ ...prev, suppliers: updatedSuppliers })); 
//                             toast.success(`Supplier '${propertyKey}' updated successfully!`);
//                         } else {
//                             toast.error(`Failed to update '${propertyKey}': ` + (result.error?.message || 'Unknown error'));
//                             loadInitialData(); 
//                         }
//                     } catch (error) {
//                         console.error('Error updating supplier property:', error);
//                         toast.error(`Error updating '${propertyKey}': ` + error.message);
//                         loadInitialData();
//                     }
//                 },
//             },
//             duration: 5000,
//             cancel: {
//                 label: 'Cancel',
//                 onClick: () => toast.info('Change cancelled.'),
//             }
//         });
//     };

    
// const SupplierForm = ({ initialData, onSubmit, onCancel, formTitle, submitButtonText, availableSuppliers }) => {

//   const [selectedSupplier, setSelectedSupplier] = useState(
//     initialData.supplierId
//       ? availableSuppliers.find(s => s._id === initialData.supplierId) || null
//       : null
//   );

//   const [redirectType, setRedirectType] = useState(
//     initialData.redirectType || 'static' // Initialize redirectType from initialData
//   );

//   const [formData, setFormData] = useState({
//     ...initialData,
//     // Ensure dynamicRedirects is always an object, even if initialData doesn't have it
//     dynamicRedirects: {
//       completeUrl: initialData.dynamicRedirects?.completeUrl || '',
//       terminateUrl: initialData.dynamicRedirects?.terminateUrl || '',
//       overQuotaUrl: initialData.dynamicRedirects?.overQuotaUrl || '',
//       qualityTermUrl: initialData.dynamicRedirects?.qualityTermUrl || '',
//       surveyCloseUrl: initialData.dynamicRedirects?.surveyCloseUrl || '',
//       // If initialData.dynamicRedirects exists, it will overwrite the defaults above
//       // ... (initialData.dynamicRedirects || {}) // This was correct, but better to explicitly set keys
//     },
//     // Initialize other fields from initialData or defaults
//     quota: initialData.quota || 0,
//     clickQuota: initialData.clickQuota || 0,
//     cpi: initialData.cpi || 0,
//     supplierProjectId: initialData.supplierProjectId || '',
//     supplierUrl: initialData.supplierUrl || '',
//     testLink: initialData.testLink !== undefined ? initialData.testLink : false,
//     allowTraffic: initialData.allowTraffic !== undefined ? initialData.allowTraffic : true,
//     security: initialData.security !== undefined ? initialData.security : false,
//     reAttempt: initialData.reAttempt !== undefined ? initialData.reAttempt : false,
//     api: initialData.api !== undefined ? initialData.api : false,
//     status: initialData.status || 'active',
//   });

//   useEffect(() => {
//     if (initialData.supplierId) {
//       const currentSupplier = availableSuppliers.find(s => s._id === initialData.supplierId);
//       if (currentSupplier) {
//         setSelectedSupplier(currentSupplier);
//         setFormData(prev => ({
//           ...prev,
//           supplierCode: currentSupplier.supplierCode || '',
//           supplierName: currentSupplier.supplierName || '',
//           cpi: initialData.cpi || currentSupplier.b2cCpi || currentSupplier.b2bCpi || currentSupplier.healthcareCpi || 0,
//           // Ensure dynamicRedirects are properly initialized for editing existing entries
//           dynamicRedirects: {
//             completeUrl: initialData.dynamicRedirects?.completeUrl || '',
//             terminateUrl: initialData.dynamicRedirects?.terminateUrl || '',
//             overQuotaUrl: initialData.dynamicRedirects?.overQuotaUrl || '',
//             qualityTermUrl: initialData.dynamicRedirects?.qualityTermUrl || '',
//             surveyCloseUrl: initialData.dynamicRedirects?.surveyCloseUrl || '',
//           },
//           // Make sure redirectType is set based on initialData
//           redirectType: initialData.redirectType || 'static',
//         }));
//         // Also set the local redirectType state
//         setRedirectType(initialData.redirectType || 'static');
//       }
//     }
//   }, [initialData, availableSuppliers]);

//   const handleFormChange = (e) => {
//     const { name, value, type, checked } = e.target;

//     if (name.startsWith('dynamic')) {
//       // Correctly extract the key and ensure it's camelCase for the state object
//       const keyMap = {
//         dynamicCompleteUrl: 'completeUrl',
//         dynamicTerminateUrl: 'terminateUrl',
//         dynamicOverQuotaUrl: 'overQuotaUrl',
//         dynamicQualityTermUrl: 'qualityTermUrl',
//         dynamicSurveyCloseUrl: 'surveyCloseUrl',
//       };
//       const nestedKey = keyMap[name]; // Map input name to state key

//       setFormData(prev => ({
//         ...prev,
//         dynamicRedirects: {
//           ...prev.dynamicRedirects,
//           [nestedKey]: value
//         }
//       }));
//     } else {
//       setFormData(prev => ({
//         ...prev,
//         [name]: type === 'checkbox' ? checked : value
//       }));
//     }
//   };

//   const handleSelectSupplier = (e) => {
//     const selectedId = e.target.value;
//     const selectedSupplier = availableSuppliers.find(s => s._id === selectedId);

//     if (selectedSupplier) {
//       setSelectedSupplier(selectedSupplier);
//       setFormData(prev => ({
//         ...prev,
//         supplierId: selectedSupplier._id,
//         supplierCode: selectedSupplier.supplierCode || '',
//         supplierName: selectedSupplier.supplierName || '',
//         // When a new supplier is selected, update CPI based on their defaults
//         cpi: selectedSupplier.b2cCpi || selectedSupplier.b2bCpi || selectedSupplier.healthcareCpi || 0,
//         // Reset dynamicRedirects if a new supplier is selected (optional, depends on UX)
//         // If you want to keep previously entered dynamic redirects, remove this
//         dynamicRedirects: {
//           completeUrl: '',
//           terminateUrl: '',
//           overQuotaUrl: '',
//           qualityTermUrl: '',
//           surveyCloseUrl: '',
//         },
//         redirectType: 'static' // Default to static when a new supplier is chosen
//       }));
//       setRedirectType('static'); // Also update the redirectType state
//     }
//   };

//   const handleFormSubmit = (e) => {
//     e.preventDefault();

//     const payload = {
//       ...formData,
//       redirectType, // Always send the redirectType from state
//     };

//     if (redirectType === 'dynamic') {
//       // Ensure dynamicRedirects is sent as an object, even if URLs are empty
//       payload.dynamicRedirects = {
//         completeUrl: formData.dynamicRedirects.completeUrl || '',
//         terminateUrl: formData.dynamicRedirects.terminateUrl || '',
//         overQuotaUrl: formData.dynamicRedirects.overQuotaUrl || '',
//         qualityTermUrl: formData.dynamicRedirects.qualityTermUrl || '',
//         surveyCloseUrl: formData.dynamicRedirects.surveyCloseUrl || '',
//       };
//       // For dynamic, explicitly nullify the "static" URL fields
//       payload.completeUrl = null;
//       payload.terminateUrl = null;
//       payload.overQuotaUrl = null;
//       payload.qualityTermUrl = null;
//       payload.surveyCloseUrl = null;
//     } else {
//       // If redirectType is static, explicitly set dynamicRedirects to null
//       payload.dynamicRedirects = null;
//       // Send the master supplier's static URLs when redirectType is static
//       if (selectedSupplier) {
//         payload.completeUrl = selectedSupplier.completeUrl || '';
//         payload.terminateUrl = selectedSupplier.terminateUrl || '';
//         payload.overQuotaUrl = selectedSupplier.overQuotaUrl || '';
//         payload.qualityTermUrl = selectedSupplier.qualityTermUrl || '';
//         payload.surveyCloseUrl = selectedSupplier.surveyCloseUrl || '';
//       } else {
//         // Fallback for new supplier mapping or if selectedSupplier somehow isn't set
//         payload.completeUrl = '';
//         payload.terminateUrl = '';
//         payload.overQuotaUrl = '';
//         payload.qualityTermUrl = '';
//         payload.surveyCloseUrl = '';
//       }
//     }

//     onSubmit(payload);
//   };

//   return (
//     <div className="mt-6 p-6 border border-gray-300 rounded-lg bg-gray-50">
//       <h4 className="text-lg font-semibold mb-4 text-gray-900">{formTitle}</h4>
//       <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         <div className="md:col-span-2">
//           <label className="block text-sm font-medium text-gray-700">Select Supplier*</label>
//           <select
//             name="supplierId"
//             value={formData.supplierId || ''}
//             onChange={handleSelectSupplier}
//             className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//             required
//           >
//             <option value="">-- Select a Supplier --</option>
//             {availableSuppliers.map(s => (
//               <option key={s._id} value={s._id}>
//                 {s.supplierName} ({s.supplierCode})
//               </option>
//             ))}
//           </select>
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-gray-700">Supplier Name*</label>
//           <input
//             type="text"
//             name="supplierName"
//             value={formData.supplierName || ''}
//             onChange={handleFormChange}
//             className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//             required
//           />
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-gray-700">Supplier Code</label>
//           <input
//             type="text"
//             name="supplierCode"
//             value={formData.supplierCode || ''}
//             onChange={handleFormChange}
//             className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//           />
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-gray-700">Supplier Project ID</label>
//           <input
//             type="text"
//             name="supplierProjectId"
//             value={formData.supplierProjectId || ''}
//             onChange={handleFormChange}
//             className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//             placeholder="Enter Supplier ID"
//           />
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-gray-700">Quota*</label>
//           <input
//             type="number"
//             name="quota"
//             value={formData.quota}
//             onChange={handleFormChange}
//             className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//             min="0"
//             required
//           />
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-gray-700">Click Quota*</label>
//           <input
//             type="number"
//             name="clickQuota"
//             value={formData.clickQuota}
//             onChange={handleFormChange}
//             className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//             min="0"
//             required
//           />
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-gray-700">CPI*</label>
//           <input
//             type="number"
//             step="0.01"
//             name="cpi"
//             value={formData.cpi}
//             onChange={handleFormChange}
//             className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//             min="0.01"
//             required
//           />
//         </div>

//         <div className="md:col-span-2">
//           <label className="block text-sm font-semibold text-black mb-2">Redirect Type</label>
//           <div className="flex flex-col sm:flex-row gap-4">
//             <label className="flex items-center gap-3 cursor-pointer text-black hover:text-blue-600 transition">
//               <input
//                 type="radio"
//                 name="redirectType"
//                 value="static"
//                 checked={redirectType === 'static'}
//                 onChange={() => setRedirectType('static')}
//                 className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300"
//               />
//               <span className="text-base font-medium">Static (Use Supplier Defaults)</span>
//             </label>

//             <label className="flex items-center gap-3 cursor-pointer text-black hover:text-blue-600 transition">
//               <input
//                 type="radio"
//                 name="redirectType"
//                 value="dynamic"
//                 checked={redirectType === 'dynamic'}
//                 onChange={() => setRedirectType('dynamic')}
//                 className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300"
//               />
//               <span className="text-base font-medium">Dynamic (Project-Specific)</span>
//             </label>
//           </div>
//         </div>

//         {redirectType === 'dynamic' && (
//           <div className="md:col-span-2 mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
//             <h4 className="font-medium text-yellow-800 mb-3">Configure Dynamic Redirect URLs</h4>
//             <div className="grid grid-cols-1 gap-3">
//               <div>
//                 <label className="block text-sm font-medium text-yellow-700 mb-1">Complete URL</label>
//                 <input
//                   type="text"
//                   name="dynamicCompleteUrl"
//                   value={formData.dynamicRedirects.completeUrl || ''}
//                   onChange={handleFormChange}
//                   className="w-full p-2 border border-gray-300 rounded text-gray-900"
//                   placeholder="Enter Complete URL"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-yellow-700 mb-1">Terminate URL</label>
//                 <input
//                   type="text"
//                   name="dynamicTerminateUrl"
//                   value={formData.dynamicRedirects.terminateUrl || ''}
//                   onChange={handleFormChange}
//                   className="w-full p-2 border border-gray-300 rounded text-gray-900"
//                   placeholder="Enter Terminate URL"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-yellow-700 mb-1">Over Quota URL</label>
//                 <input
//                   type="text"
//                   name="dynamicOverQuotaUrl"
//                   value={formData.dynamicRedirects.overQuotaUrl || ''}
//                   onChange={handleFormChange}
//                   className="w-full p-2 border border-gray-300 rounded text-gray-900"
//                   placeholder="Enter Over Quota URL"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-yellow-700 mb-1">Quality Term URL</label>
//                 <input
//                   type="text"
//                   name="dynamicQualityTermUrl"
//                   value={formData.dynamicRedirects.qualityTermUrl || ''}
//                   onChange={handleFormChange}
//                   className="w-full p-2 border border-gray-300 rounded text-gray-900"
//                   placeholder="Enter Quality Term URL"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-yellow-700 mb-1">Survey Close URL</label>
//                 <input
//                   type="text"
//                   name="dynamicSurveyCloseUrl"
//                   value={formData.dynamicRedirects.surveyCloseUrl || ''}
//                   onChange={handleFormChange}
//                   className="w-full p-2 border border-gray-300 rounded text-gray-900"
//                   placeholder="Enter Survey Close URL"
//                 />
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Redirect URL Preview Section */}
//         {selectedSupplier && redirectType === 'static' && ( // Only show static URLs if redirectType is static
//           <div className="md:col-span-2 mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
//             <h4 className="font-medium text-blue-800 mb-2">Supplier Default Redirect URLs</h4>
//             <div className="grid grid-cols-1 gap-2 text-sm">
//               <div className="flex items-center">
//                 <span className="w-32 font-medium text-blue-700">Complete:</span>
//                 <span className="flex-1 truncate text-blue-900">
//                   {selectedSupplier.completeUrl || 'Not configured'}
//                 </span>
//               </div>
//               <div className="flex items-center">
//                 <span className="w-32 font-medium text-blue-700">Terminate:</span>
//                 <span className="flex-1 truncate text-blue-900">
//                   {selectedSupplier.terminateUrl || 'Not configured'}
//                 </span>
//               </div>
//               <div className="flex items-center">
//                 <span className="w-32 font-medium text-blue-700">Over Quota:</span>
//                 <span className="flex-1 truncate text-blue-900">
//                   {selectedSupplier.overQuotaUrl || 'Not configured'}
//                 </span>
//               </div>
//               <div className="flex items-center">
//                 <span className="w-32 font-medium text-blue-700">Quality Term:</span>
//                 <span className="flex-1 truncate text-blue-900">
//                   {selectedSupplier.qualityTermUrl || 'Not configured'}
//                 </span>
//               </div>
//               <div className="flex items-center">
//                 <span className="w-32 font-medium text-blue-700">Survey Close:</span>
//                 <span className="flex-1 truncate text-blue-900">
//                   {selectedSupplier.surveyCloseUrl || 'Not configured'}
//                 </span>
//               </div>
//             </div>
//           </div>
//         )}

//         <div className="md:col-span-2 flex items-center mt-2 space-x-4">
//           <div className="flex items-center">
//             <input
//               type="checkbox"
//               name="testLink"
//               checked={formData.testLink}
//               onChange={handleFormChange}
//               className="form-checkbox"
//               // You need to define `colors` array or use direct color values
//               style={{ accentColor: 'blue' }} // Example: use a specific color
//             />
//             <label className="ml-2 text-sm text-gray-700">Test Link</label>
//           </div>

//           <div className="flex items-center">
//             <input
//               type="checkbox"
//               name="allowTraffic"
//               checked={formData.allowTraffic}
//               onChange={handleFormChange}
//               className="form-checkbox"
//               style={{ accentColor: 'green' }} // Example: use a specific color
//             />
//             <label className="ml-2 text-sm text-gray-700">Allow Traffic</label>
//           </div>
//         </div>

//         <div className="md:col-span-2">
//           <label className="block text-sm font-medium text-gray-700">Supplier URL</label>
//           <input
//             type="text"
//             name="supplierUrl"
//             value={formData.supplierUrl || ''}
//             onChange={handleFormChange}
//             className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//             placeholder="Auto-generated or enter custom URL"
//           />
//         </div>

//         {/* Add more fields if necessary, like status */}
//         <div className="md:col-span-2">
//           <label className="block text-sm font-medium text-gray-700">Status</label>
//           <select
//             name="status"
//             value={formData.status || ''}
//             onChange={handleFormChange}
//             className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//           >
//             <option value="active">Active</option>
//             <option value="paused">Paused</option>
//             <option value="closed">Closed</option>
//           </select>
//         </div>


//       </form>

//       <div className="flex justify-end gap-3 mt-6">
//         <button
//           type="submit"
//           onClick={handleFormSubmit}
//           className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
//           // Disable button if required fields are not met or CPI/Quota are invalid
//           disabled={!formData.supplierId || formData.quota <= 0 || formData.cpi <= 0}
//         >
//           {submitButtonText}
//         </button>
//         <button
//           type="button"
//           onClick={onCancel}
//           className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg"
//         >
//           Cancel
//         </button>
//       </div>
//     </div>
//   );
// };

    
//     // const handleAddSupplier = async (formData) => { 
//     //     if (!projectId) return;

//     //     if (!formData.supplierName || formData.quota <= 0 || formData.cpi <= 0) {
//     //         toast.error('Please fill in supplier name, quota, and CPI (must be greater than 0)');
//     //         return;
//     //     }

//     //     try {
//     //         const supplierDataToSend = {
//     //             ...formData,
//     //             supplierUrl: formData.supplierUrl || `http://autogen-url.com/project/${projectId}/supplier/${formData.supplierCode || 'new'}` 
//     //         };

//     //         const response = await fetch(`http://localhost:5001/api/projects/${projectId}/suppliers`, {
//     //             method: 'POST',
//     //             headers: {
//     //                 'Content-Type': 'application/json',
//     //             },
//     //             body: JSON.stringify(supplierDataToSend)
//     //         });

//     //         const result = await response.json();

//     //         if (result.success) {
//     //             loadInitialData(); 
//     //             setShowAddSupplier(false); 
//     //             toast.success('Supplier added successfully!');
//     //         } else {
//     //             toast.error('Failed to add supplier: ' + (result.error?.message || result.error || 'Unknown error'));
//     //         }
//     //     } catch (error) {
//     //         console.error('Error adding supplier:', error);
//     //         toast.error('Failed to add supplier: ' + error.message);
//     //     }
//     // };

    
//     // const handleUpdateSupplier = async (formData) => { 
//     //     if (!projectId || !supplierToEdit) return;

//     //     if (!formData.supplierName || formData.quota <= 0 || formData.cpi <= 0) {
//     //         toast.error('Please fill in supplier name, quota, and CPI (must be greater than 0)');
//     //         return;
//     //     }

//     //     const updatedSuppliers = project.suppliers.map(sup => 
//     //         sup._id === supplierToEdit._id ? { ...formData, _id: sup._id } : sup
//     //     );

//     //     try {
//     //         const result = await apiCall(projectAPI.updateProject, projectId, {
//     //             suppliers: updatedSuppliers 
//     //         });

//     //         if (result.success) {
//     //             loadInitialData(); 
//     //             setShowEditSupplierForm(false); 
//     //             setSupplierToEdit(null); 
//     //             toast.success('Supplier updated successfully!');
//     //         } else {
//     //             toast.error('Failed to update supplier: ' + (result.error?.message || 'Unknown error'));
//     //         }
//     //     } catch (error) {
//     //         console.error('Error updating supplier:', error);
//     //         toast.error('Error updating supplier: ' + error.message);
//     //     }
//     // };

//     // const copyToClipboard = (text) => {
//     //     navigator.clipboard.writeText(text);
//     //     toast.success('Link copied to clipboard!');
//     // };

        
//     // const getStatusDotColorClass = (status) => {
//     //     switch (status.toLowerCase()) {
//     //       case 'active':
//     //         return 'bg-green-500';
//     //       case 'inactive':
//     //         return 'bg-yellow-500';
//     //       case 'onhold':
//     //         return 'bg-sky-500';
//     //       case 'closed':
//     //         return 'bg-red-500';
//     //       case 'invoiced':
//     //         return 'bg-purple-500';
//     //       case 'tracker':
//     //         return 'bg-gray-500';
//     //       default:
//     //         return 'bg-black'; 
//     //     }
//     //   };
    
      
//     //   const getStatusTextColorClass = (status) => {
//     //     switch (status.toLowerCase()) {
//     //       case 'active':
//     //         return 'text-green-800';
//     //       case 'inactive':
//     //         return 'text-yellow-800';
//     //       case 'onhold':
//     //         return 'text-sky-800';
//     //       case 'closed':
//     //         return 'text-red-800';
//     //       case 'invoiced':
//     //         return 'text-purple-800';
//     //       case 'tracker':
//     //         return 'text-gray-800';
//     //       default:
//     //         return 'text-black'; 
//     //     }
//     //   };

      
//     // const handleToggleSupplierProperty = async (supplierIndex, propertyKey, currentValue) => {
//     //     const supplierToUpdate = project.suppliers[supplierIndex];
//     //     const newPropertyValue = !currentValue; 

//     //     toast.info(`Do you really want to change '${propertyKey}' to '${String(newPropertyValue)}' for supplier '${supplierToUpdate.supplierName}'?`, {
//     //         action: {
//     //             label: 'Confirm',
//     //             onClick: async () => {
//     //                 const updatedSuppliers = [...project.suppliers];
//     //                 updatedSuppliers[supplierIndex] = {
//     //                     ...supplierToUpdate,
//     //                     [propertyKey]: newPropertyValue
//     //                 };

//     //                 try {
//     //                     const result = await apiCall(projectAPI.updateProject, projectId, {
//     //                         suppliers: updatedSuppliers 
//     //                     });

//     //                     if (result.success) {
//     //                         setProject(prev => ({ ...prev, suppliers: updatedSuppliers })); 
//     //                         toast.success(`Supplier '${propertyKey}' updated successfully!`);
//     //                     } else {
//     //                         toast.error(`Failed to update '${propertyKey}': ` + (result.error?.message || 'Unknown error'));
//     //                         loadInitialData(); 
//     //                     }
//     //                 } catch (error) {
//     //                     console.error('Error updating supplier property:', error);
//     //                     toast.error(`Error updating '${propertyKey}': ` + error.message);
//     //                     loadInitialData();
//     //                 }
//     //             },
//     //         },
//     //         duration: 5000,
//     //         cancel: {
//     //             label: 'Cancel',
//     //             onClick: () => toast.info('Change cancelled.'),
//     //         }
//     //     });
//     // };

    
//     // const SupplierForm = ({ initialData, onSubmit, onCancel, formTitle, submitButtonText, availableSuppliers }) => {
//     //     const [formData, setFormData] = useState(initialData);

        
//     //     useEffect(() => {
//     //         setFormData(initialData);
//     //     }, [initialData]); 

//     //     const handleFormChange = (e) => {
//     //         const { name, value, type, checked } = e.target;
//     //         setFormData(prev => ({
//     //             ...prev,
//     //             [name]: type === 'checkbox' ? checked : value
//     //         }));
//     //     };

//     //     const handleSelectSupplier = (e) => {
//     //         const selectedId = e.target.value;
//     //         const selectedSupplier = (availableSuppliers || []).find(s => s._id === selectedId); 
//     //         if (selectedSupplier) {
//     //             setFormData(prev => ({
//     //                 ...prev,
//     //                 supplierCode: selectedSupplier.supplierCode || '',
//     //                 supplierName: selectedSupplier.supplierName || '',
//     //             }));
//     //         } else {
//     //             setFormData(prev => ({ ...prev, supplierCode: '', supplierName: '' })); 
//     //         }
//     //     };

//     //     const handleFormSubmit = (e) => {
//     //         e.preventDefault();
//     //         onSubmit(formData);
//     //     };

//     //     return (
//     //         <div className="mt-6 p-6 border border-gray-300 rounded-lg bg-gray-50">
//     //             <h4 className="text-lg font-semibold mb-4 text-gray-900">{formTitle}</h4>
//     //             <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    
//     //                 {formTitle === "Add New Supplier to Project" && (
//     //                     <div>
//     //                         <label className="block text-sm font-medium text-gray-700">Select Existing Supplier:</label>
//     //                         <select
//     //                             value={''} 
//     //                             onChange={handleSelectSupplier}
//     //                             className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//     //                         >
//     //                             <option value="">-- Select or Type Manually --</option>
//     //                             {(availableSuppliers || []).map(s => ( 
//     //                                 <option key={s._id} value={s._id}>
//     //                                     {s.supplierName} ({s.supplierCode})
//     //                                 </option>
//     //                             ))}
//     //                         </select>
//     //                     </div>
//     //                 )}
                    
//     //                 {/* Supplier Name (can be typed or filled from selection) */}
//     //                 <div>
//     //                     <label className="block text-sm font-medium text-gray-700">Supplier Name*</label>
//     //                     <input
//     //                         type="text"
//     //                         name="supplierName"
//     //                         value={formData.supplierName}
//     //                         onChange={handleFormChange}
//     //                         className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//     //                         placeholder="Enter supplier name"
//     //                         required
//     //                     />
//     //                 </div>
//     //                 {/* Supplier Code */}
//     //                 <div>
//     //                     <label className="block text-sm font-medium text-gray-700">Supplier Code</label>
//     //                     <input
//     //                         type="text"
//     //                         name="supplierCode"
//     //                         value={formData.supplierCode}
//     //                         onChange={handleFormChange}
//     //                         className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//     //                         placeholder="Auto-filled or enter code"
//     //                     />
//     //                 </div>
//     //                 {/* Include SUID */}
//     //                 <div>
//     //                     <label className="block text-sm font-medium text-gray-700">Include SUID (Supplier Project ID)</label>
//     //                     <input
//     //                         type="text"
//     //                         name="supplierProjectId"
//     //                         value={formData.supplierProjectId}
//     //                         onChange={handleFormChange}
//     //                         className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//     //                         placeholder="Enter Supplier Project ID"
//     //                     />
//     //                 </div>
//     //                 {/* Supplier Quota */}
//     //                 <div>
//     //                     <label className="block text-sm font-medium text-gray-700">Supplier Quota*</label>
//     //                     <input
//     //                         type="number"
//     //                         name="quota"
//     //                         value={formData.quota}
//     //                         onChange={handleFormChange}
//     //                         className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//     //                         min="0"
//     //                         required
//     //                     />
//     //                 </div>
//     //                 {/* Click Quota */}
//     //                 <div>
//     //                     <label className="block text-sm font-medium text-gray-700">Click Quota*</label>
//     //                     <input
//     //                         type="number"
//     //                         name="clickQuota"
//     //                         value={formData.clickQuota}
//     //                         onChange={handleFormChange}
//     //                         className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//     //                         min="0"
//     //                         required
//     //                     />
//     //                 </div>
//     //                 {/* CPI */}
//     //                 <div>
//     //                     <label className="block text-sm font-medium text-gray-700">CPI*</label>
//     //                     <input
//     //                         type="number"
//     //                         step="0.01"
//     //                         name="cpi"
//     //                         value={formData.cpi}
//     //                         onChange={handleFormChange}
//     //                         className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900"
//     //                         min="0.01"
//     //                         required
//     //                     />
//     //                 </div>
                     
//     //                  <div>
//     //                     <label className="block text-sm font-medium text-gray-700">Supplier URL</label>
//     //                     <input
//     //                         type="text"
//     //                         name="supplierUrl"
//     //                         value={formData.supplierUrl || "Auto-generated on server"}
//     //                         className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-gray-100 cursor-not-allowed"
//     //                         disabled
//     //                     />
//     //                 </div>
//     //             </form>
                
//     //             <div className="flex justify-end gap-3 mt-6">
//     //                 <button
//     //                     type="submit" 
//     //                     onClick={handleFormSubmit} 
//     //                     className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
//     //                     disabled={!formData.supplierName || formData.quota <= 0 || formData.cpi <= 0}
//     //                 >
//     //                     {submitButtonText}
//     //                 </button>
//     //                 <button
//     //                     type="button"
//     //                     onClick={onCancel}
//     //                     className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg"
//     //                 >
//     //                     Cancel
//     //                 </button>
//     //             </div>
//     //         </div>
//     //     );
//     // };

//    const SupplierRedirectsModal = ({ supplier, onClose, allSuppliers }) => {
//   if (!supplier) return null;

  
//   const fullSupplier = allSuppliers.find(s => s.supplierCode === supplier.supplierCode);

  
//   const completeLink = fullSupplier?.completeUrl || `https://example.com/complete?status=complete&pid=${projectId}&sid=${supplier.supplierProjectId || 'N/A'}&uid=[UNIQUE_USER_ID]`;
//   const terminateLink = fullSupplier?.terminateUrl || `https://example.com/terminate?status=terminate&pid=${projectId}&sid=${supplier.supplierProjectId || 'N/A'}&uid=[UNIQUE_USER_ID]`;
//   const overQuotaLink = fullSupplier?.overQuotaUrl || `https://example.com/overquota?status=overquota&pid=${projectId}&sid=${supplier.supplierProjectId || 'N/A'}&uid=[UNIQUE_USER_ID]`;
//   const qualityTermLink = fullSupplier?.qualityTermUrl || `https://example.com/qualityterm?status=qualityterm&pid=${projectId}&sid=${supplier.supplierProjectId || 'N/A'}&uid=[UNIQUE_USER_ID]`;

//         return (
//             <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//                 <div className="bg-white p-8 rounded-lg shadow-xl max-w-2xl w-full">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-900">
//                         Redirect Links for {supplier.supplierName} ({supplier.supplierCode})
//                     </h3>
//                     <div className="space-y-4">
//                         <div>
//                             <label className="block text-sm font-medium mb-1 text-gray-700">Complete:</label>
//                             <div className="flex items-center gap-2">
//                                 <input
//                                     type="text"
//                                     readOnly
//                                     value={completeLink}
//                                     className="flex-1 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-900"
//                                 />
//                                 <button
//                                     onClick={() => copyToClipboard(completeLink)}
//                                     className="p-2 rounded hover:bg-gray-200"
//                                     title="Copy Link"
//                                 >
//                                     <Copy size={16} />
//                                 </button>
//                             </div>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium mb-1 text-gray-700">Terminate:</label>
//                             <div className="flex items-center gap-2">
//                                 <input
//                                     type="text"
//                                     readOnly
//                                     value={terminateLink}
//                                     className="flex-1 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-900"
//                                 />
//                                 <button
//                                     onClick={() => copyToClipboard(terminateLink)}
//                                     className="p-2 rounded hover:bg-gray-200"
//                                     title="Copy Link"
//                                 >
//                                     <Copy size={16} />
//                                 </button>
//                             </div>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium mb-1 text-gray-700">Over Quota:</label>
//                             <div className="flex items-center gap-2">
//                                 <input
//                                     type="text"
//                                     readOnly
//                                     value={overQuotaLink}
//                                     className="flex-1 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-900"
//                                 />
//                                 <button
//                                     onClick={() => copyToClipboard(overQuotaLink)}
//                                     className="p-2 rounded hover:bg-gray-200"
//                                     title="Copy Link"
//                                 >
//                                     <Copy size={16} />
//                                 </button>
//                             </div>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium mb-1 text-gray-700">Quality Term:</label>
//                             <div className="flex items-center gap-2">
//                                 <input
//                                     type="text"
//                                     readOnly
//                                     value={qualityTermLink}
//                                     className="flex-1 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-900"
//                                 />
//                                 <button
//                                     onClick={() => copyToClipboard(qualityTermLink)}
//                                     className="p-2 rounded hover:bg-gray-200"
//                                     title="Copy Link"
//                                 >
//                                     <Copy size={16} />
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                     <div className="flex justify-end mt-6">
//                         <button
//                             onClick={onClose}
//                             className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg"
//                         >
//                             Close
//                         </button>
//                     </div>
//                 </div>
//             </div>
//         );
//     };

//     const formatFilterLabel = (key) => {
//     const labelMap = {
//     preScreen: "Pre-Screen",
//     exclude: "Exclude",
//     tSign: "T-Sign",
//     geoLocation: "Geo Location",
//     captcha: "Captcha",
//     reInvite: "Re-Invite",
//     uniqueIP: "Unique IP",
//     pii: "PII",
//     reRoute: "Re-Route",
//     speeder: "Speeder",
//     centryLOI: 'Centry LOI',
//     dynamicThanksUrl: "Dynamic Thanks URL"
//     };
  
//     return labelMap[key] || key.replace(/([A-Z])/g, ' $1');
//     };


//     if (!projectId) {
//         return (
//             <div className="text-center py-12">
//                 <div className="text-gray-900 text-lg">No project ID provided</div>
//                 <button
//                     onClick={() => onNavigate('project-list')}
//                     className="mt-4 hover:opacity-80 transition text-blue-600"
//                 >
//                     ← Back to Projects
//                 </button>
//             </div>
//         );
//     }

//     if (loading) {
//         return (
//             <div className="flex justify-center items-center h-64">
//                 <div 
//                     className="animate-spin rounded-full h-12 w-12 border-b-2"
//                     style={{ borderColor: colors[0] }}
//                 ></div>
//             </div>
//         );
//     }

//     if (!project) {
//         return (
//             <div className="text-center py-12">
//                 <div className="text-gray-900 text-lg">Project not found</div>
//                 <button
//                     onClick={() => onNavigate('project-list')}
//                     className="mt-4 hover:opacity-80 transition text-blue-600"
//                 >
//                     ← Back to Projects
//                 </button>
//             </div>
//         );
//     }

//     const clientDisplayInfo = clientDataMap[project.clientId?._id || project.client] || {
//         clientName: project.clientId?.clientName || 'N/A',
//         clientCode: project.clientId?.clientCode || 'N/A'
//     };

//     const ProjectDetailTab = () => (
//         <div className="max-w-6xl mx-auto bg-white shadow-lg rounded-xl p-8">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//                 {/* Left Column */}
//                 <div className="space-y-4">
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Project Code</span>
//                         <span className="text-gray-900">: {project.projectCode}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Project Name</span>
//                         <span className="text-gray-900">: {project.projectName}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Project Category</span>
//                         <span className="text-gray-900">: {project.projectCategory || 'N/A'}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">LOI (Min)</span>
//                         <span className="text-gray-900">: {project.loi || project.LOI}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">IR (%)</span>
//                         <span className="text-gray-900">: {project.ir || project.IR}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Start Date</span>
//                         <span className="text-gray-900">: {new Date(project.startDate).toLocaleDateString('en-GB')}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">End Date</span>
//                         <span className="text-gray-900">: {new Date(project.endDate).toLocaleDateString('en-GB')}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Currency</span>
//                         <span className="text-gray-900">: {project.currency}</span>
//                     </div>
//                 </div>

//                 {/* Right Column */}
//                 <div className="space-y-4">
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Client Code</span>
//                         <span className="text-gray-900">: {clientDisplayInfo.clientCode}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Client Name</span>
//                         <span className="text-gray-900">: {clientDisplayInfo.clientName}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Country</span>
//                         <span className="text-gray-900">: {project.country}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Language</span>
//                         <span className="text-gray-900">: {project.language || 'English'}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Sample Size</span>
//                         <span className="text-gray-900">: {project.sampleSize}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Click Quota</span>
//                         <span className="text-gray-900">: {project.clickQuota || 0}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Project CPI</span>
//                         <span className="text-gray-900">: {project.projectCPI}</span>
//                     </div>
//                     <div className="flex">
//                         <span className="w-40 text-sm font-medium text-gray-900">Supplier CPI</span>
//                         <span className="text-gray-900">: {project.supplierCPI || '0.00'}</span>
//                     </div>
//                 </div>
//             </div>

//             {/* Description */}
//             <div className="mt-8">
//                 <h3 className="text-lg font-semibold mb-4 text-gray-900">Project Description</h3>
//                 <div className="bg-gray-50 p-4 rounded-lg text-gray-900">
//                     {project.description || 'No description available'}
//                 </div>
//             </div>

//             {/* Project Filters */}
//             <div className="mt-8">
//                 <h3 className="text-lg font-semibold border-b pb-2 mb-4 text-gray-900">Project Filter</h3>
//                 // Replace the existing filter mapping code with this:
// <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
//   {[
//     'preScreen', 'exclude', 'tSign', 'geoLocation', 'captcha', 'reInvite', 
//     'uniqueIP', 'pii', 'reRoute', 'speeder', 'centryLOI', 'dynamicThanksUrl'
//   ].map(key => {
//     // Skip uniqueIPCount as before
//     if (key === 'uniqueIPCount') return null;
    
//     const value = project.filters?.[key] || false;
    
//     return (
//       <div key={key} className="flex items-center space-x-2">
//         <input 
//           type="checkbox" 
//           checked={value} 
//           onChange={(e) => {
//             const updatedProject = {
//               ...project,
//               filters: {
//                 ...project.filters,
//                 [key]: e.target.checked
//               }
//             };
//             setProject(updatedProject);
            
//             apiCall(projectAPI.updateProject, projectId, {
//               filters: updatedProject.filters
//             });
//             if (result.success) {
//               toast.success(`Filter "${formatFilterLabel(key)}" updated successfully!`);
//             } else {
//               toast.error(`Failed to update filter "${formatFilterLabel(key)}": ` + (result.error?.message || 'Unknown error'));
//               setProject(project);
//             }
//           }}
//           className="form-checkbox transition"
//           style={{ accentColor: colors[0] }}
//         />
//         <span className="text-sm capitalize text-gray-900">
//           {formatFilterLabel(key)}
//         </span>
//         {key === 'uniqueIP' && value && (
//           <input
//             type="number"
//             value={project.filters?.uniqueIPCount || 1}
//             min={1}
//             max={10}
//             onChange={(e) => {
//               const updatedProject = {
//                 ...project,
//                 filters: {
//                   ...project.filters,
//                   uniqueIPCount: parseInt(e.target.value) || 1
//                 }
//               };
//               setProject(updatedProject);
              
//               apiCall(projectAPI.updateProject, projectId, {
//                 filters: updatedProject.filters
//               });
//               if (!result.success) {
//                 toast.error(`Failed to update unique IP count: ` + (result.error?.message || 'Unknown error'));
//                 setProject(project);
//               }
//             }}
//             className="w-14 px-2 py-1 border border-gray-300 rounded-md bg-gray-100 text-gray-900"
//           />
//         )}
//       </div>
//     );
//   })}
// </div>
//             </div>

//             {/* Device Filters */}
//             <div className="mt-8">
//                 <h3 className="text-lg font-semibold border-b pb-2 mb-4 text-gray-900">Device Filter</h3>
//                 <div className="flex gap-6 text-sm">
//                     {Object.entries(project.deviceFilter || {}).map(([key, value]) => (
//                         <label key={key} className="flex items-center space-x-2">
//                             <input 
//                                 type="checkbox" 
//                                 checked={value} 
//                                 onChange={(e) => {
//                                     const updatedProject = {
//                                         ...project,
//                                         deviceFilter: {
//                                             ...project.deviceFilter,
//                                             [key]: e.target.checked
//                                         }
//                                     };
//                                     setProject(updatedProject);
                                    
//                                     apiCall(projectAPI.updateProject, projectId, {
//                                         deviceFilter: updatedProject.deviceFilter
//                                     });
//                                     if (result.success) {
//                                         toast.success(`Device filter "${key}" updated successfully!`);
//                                     } else {
//                                         toast.error(`Failed to update device filter "${key}": ` + (result.error?.message || 'Unknown error'));
                                        
//                                         setProject(project);
//                                     }
//                                 }}
//                                 className="form-checkbox transition"
//                                 style={{ accentColor: colors[1] }}
//                             />
//                             <span className="text-sm capitalize text-gray-900">{key} Study</span>
//                         </label>
//                     ))}
//                 </div>
//             </div>
//             // Add after the existing project details grid (around line 850)
// {/* Enhanced Project Metrics Section */}
// <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
//               <div>
//                 <h3 className="text-lg font-semibold border-b pb-2 mb-4 text-gray-900">Project Field Data</h3>
//                 <div className="space-y-3">
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Field IR (%):</span>
//                     <span className="font-medium text-gray-900">
//                       {project?.metrics?.totalStarts > 0 ? 
//                         (((project.metrics.completes || 0) + (project.metrics.overQuota || 0)) / project.metrics.totalStarts * 100).toFixed(2) : 
//                         '0.00'}
//                     </span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Average LOI:</span> {/* Changed from Median LOI to Average LOI */}
//                     <span className="font-medium text-gray-900">
//                       {project.metrics?.averageLOI !== undefined && project.metrics.averageLOI !== null ? 
//                          project.metrics.averageLOI.toFixed(2) : // Use averageLOI if available
//                          (project.loi || project.LOI || '0.00')} {/* Fallback to target LOI */}
//                     </span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Last Complete:</span>
//                     <span className="font-medium text-gray-900">
//                       {project.metrics?.lastCompleteDate ? 
//                         new Date(project.metrics.lastCompleteDate).toLocaleDateString('en-GB') : // Formatted to 'en-GB'
//                         'No completes yet'}
//                     </span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Remaining Sample:</span>
//                     <span className="font-medium text-gray-900">
//                       {Math.max(0, (project?.sampleSize || 0) - (project?.metrics?.completes || 0))}
//                     </span>
//                   </div>
//                 </div>
//               </div>
              
//               <div>
//                 <h3 className="text-lg font-semibold border-b pb-2 mb-4 text-gray-900">Traffic Data</h3>
//                 <div className="space-y-3">
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Client Click:</span>
//                     <span className="font-medium text-gray-900">{project.metrics?.uniqueClicks || 0}</span>
//                   </div>
//                   {/* <div className="flex justify-between">
//                     <span className="text-gray-600">Average LOI:</span>
//                     <span className="font-medium text-gray-900">
//                       {project.metrics?.averageLOI !== undefined && project.metrics.averageLOI !== null ? 
//                          project.metrics.averageLOI.toFixed(2) : // Use averageLOI if available
//                          (project.loi || project.LOI || '0.00')} 
//                     </span>
//                   </div> */}
//                 </div>
//               </div>
//             </div>

// {/* Supplier Mapped Table */}
// <div className="mt-8">
//   <h3 className="text-lg font-semibold border-b pb-2 mb-4 text-gray-900">Supplier Mapped</h3>
//   <div className="overflow-x-auto">
//     <table className="w-full text-sm border border-gray-200">
//       <thead className="bg-gray-800 text-white">
//         <tr>
//           <th className="px-3 py-2 text-left border-r">S.No.</th>
//           <th className="px-3 py-2 text-left border-r">SupplierCode</th>
//           <th className="px-3 py-2 text-left border-r">SupplierName</th>
//           <th className="px-3 py-2 text-center border-r">Total</th>
//           <th className="px-3 py-2 text-center border-r">Complete</th>
//           <th className="px-3 py-2 text-center border-r">Terminate</th>
//           <th className="px-3 py-2 text-center border-r">OverQuota</th>
//           <th className="px-3 py-2 text-center border-r">DropOut</th>
//           <th className="px-3 py-2 text-center border-r">QualityTerm</th>
//           <th className="px-3 py-2 text-center">Reconciled</th>
//         </tr>
//       </thead>
//       <tbody>
//         {project.suppliers?.map((supplier, index) => (
//           <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
//             <td className="px-3 py-2 border-r text-black">{index + 1}</td>
//             <td className="px-3 py-2 border-r font-medium text-black">{supplier.supplierCode}</td>
//             <td className="px-3 py-2 border-r text-black">{supplier.supplierName}</td>
//             <td className="px-3 py-2 border-r text-center text-black">{supplier.metrics?.totalStarts || 0}</td>
//             <td className="px-3 py-2 border-r text-center text-black">{supplier.metrics?.completes || 0}</td>
//             <td className="px-3 py-2 border-r text-center text-black">{supplier.metrics?.terminates || 0}</td>
//             <td className="px-3 py-2 border-r text-center text-black">{supplier.metrics?.overQuota || 0}</td>
//             <td className="px-3 py-2 border-r text-center text-black">{supplier.metrics?.dropOut || 0}</td>
//             <td className="px-3 py-2 border-r text-center text-black">{supplier.metrics?.qualityTerm || 0}</td>
//             <td className="px-3 py-2 text-center text-black">{supplier.metrics?.reconciled || 0}</td>
//           </tr>
//         ))}
//         {project.suppliers?.length > 0 && (
//           <tr className="bg-gray-800 text-white font-semibold">
//             <td className="px-3 py-2 border-r" colSpan="3">Total</td>
//             <td className="px-3 py-2 border-r text-center">
//               {project.suppliers.reduce((sum, s) => sum + (s.metrics?.totalStarts || 0), 0)}
//             </td>
//             <td className="px-3 py-2 border-r text-center">
//               {project.suppliers.reduce((sum, s) => sum + (s.metrics?.completes || 0), 0)}
//             </td>
//             <td className="px-3 py-2 border-r text-center">
//               {project.suppliers.reduce((sum, s) => sum + (s.metrics?.terminates || 0), 0)}
//             </td>
//             <td className="px-3 py-2 border-r text-center">
//               {project.suppliers.reduce((sum, s) => sum + (s.metrics?.overQuota || 0), 0)}
//             </td>
//             <td className="px-3 py-2 border-r text-center">
//               {project.suppliers.reduce((sum, s) => sum + (s.metrics?.dropOut || 0), 0)}
//             </td>
//             <td className="px-3 py-2 border-r text-center">
//               {project.suppliers.reduce((sum, s) => sum + (s.metrics?.qualityTerm || 0), 0)}
//             </td>
//             <td className="px-3 py-2 text-center">
//               {project.suppliers.reduce((sum, s) => sum + (s.metrics?.reconciled || 0), 0)}
//             </td>
//           </tr>
//         )}
//       </tbody>
//     </table>
//   </div>
// </div>
//             {/* Notes */}
//             <div className="mt-8">
//                 <h3 className="text-lg font-semibold mb-4 text-gray-900">Notes</h3>
//                 <div className="bg-gray-50 p-4 rounded-lg text-gray-900">
//                     {project.notes || 'No notes available'}
//                 </div>
//             </div>
//         </div>
//     );

//     const SurveyLinkTab = () => {
//         const [surveyLinks, setSurveyLinks] = useState({
//         liveLink: project.surveyLinks?.liveLink || '',
//         testLink: project.surveyLinks?.testLink || ''
//     });

//     const LIVE_SURVEY_PLACEHOLDER = "https://localhost:5001/TestSurvey/Index?zid=[identifier]";
//     const TEST_SURVEY_PLACEHOLDER = "https://localhost:5001/TestSurvey/Index?zid=[identifier]";

//     useEffect(() => {
//         setSurveyLinks({
//             liveLink: project.surveyLinks?.liveLink || '',
//             testLink: project.surveyLinks?.testLink || ''
//         });
//     }, [project.surveyLinks]);

//     const getProjectSupplierCodeForTest = () => {
//         if (project && project.suppliers && project.suppliers.length > 0 && project.suppliers[0].supplierCode) {
//             return project.suppliers[0].supplierCode;
//         }
//         return 'TEST_SUPPLIER_CODE_FALLBACK'; 
//     };

//     const handleTestSurveyClick = () => {
//         if (!project || !project._id) {
//             toast.error("Cannot test survey: Project ID not found. Please save the project first.");
//             return;
//         }
        
//         const actualSupplierCode = getProjectSupplierCodeForTest();
//         // The backend `survey.js` will now generate a ZID if it's missing in test mode.
//         // We do not need to generate a `sampleUserId` (uid) here, as it's been removed from the backend.
        
//         // MODIFIED URL: Removed `uid` parameter entirely from frontend generated URL
//         const yourBackendSurveyStartUrl = 
//             `http://localhost:5001/survey?pid=${project._id}&sid=${actualSupplierCode}&test=true`;
        
//         window.open(yourBackendSurveyStartUrl, '_blank');
//     };

//     const generateRedirectUrl = (transactionCode, currentProjectId, withSampleUser = false) => {
//         let baseUrl = `http://localhost:5001/Campaign?transaction_end=${transactionCode}&pid=${currentProjectId}`;
//         if (withSampleUser) {
//             // For preview, we still use [identifier] as a placeholder for frontend display
//             baseUrl += `&zid=[identifier]&preview=true`; 
//         } else {
//             baseUrl += `&zid=[identifier]`;
//         }
//         return baseUrl;
//     };

//     const handleSurveyLinkUpdate = async () => {
//         const result = await apiCall(projectAPI.updateProject, projectId, {
//             surveyLinks: {
//                 ...project.surveyLinks,
//                 liveLink: surveyLinks.liveLink,
//                 testLink: surveyLinks.testLink
//             }
//         });

//         if (result.success) {
//             toast.success('Survey links updated successfully!');
//             loadProject();
//         } else {
//             toast.error('Failed to update survey links: ' + (result.error?.message || 'Unknown error'));
//         }
//     };

//     const copyToClipboard = (text) => {
//         const el = document.createElement('textarea');
//         el.value = text;
//         document.body.appendChild(el);
//         el.select();
//         document.execCommand('copy');
//         document.body.removeChild(el);
//         toast.success('Link copied to clipboard!');
//     };

//     return (
//         <div className="max-w-6xl mx-auto bg-white shadow-lg rounded-xl p-8">
//             <div className="flex items-center justify-between mb-6">
//                 <div>
//                     <h3 className="text-lg font-semibold text-gray-900">Project Link Type*</h3>
//                     <div className="flex items-center gap-4 mt-2">
//                         <label className="flex items-center gap-2">
//                             <input
//                                 type="radio"
//                                 name="linkType"
//                                 value="single"
//                                 checked={true}
//                                 disabled
//                                 style={{ accentColor: colors[0] }}
//                             />
//                             <span className="text-gray-900">Single Link</span>
//                         </label>
//                     </div>
//                 </div>
//                 <div className="flex items-center gap-2">
//                     <label className="flex items-center gap-2">
//                         <input
//                             type="checkbox"
//                             checked={project.surveyLinks?.variableMapping}
//                             disabled
//                             style={{ accentColor: colors[1] }}
//                         />
//                         <span className="text-gray-900">Variable Mapping</span>
//                     </label>
//                     <button
//                         onClick={handleTestSurveyClick} 
//                         className="text-white px-4 py-2 rounded hover:opacity-90 transition"
//                         style={{ backgroundColor: colors[2] }}
//                     >
//                         Test Survey
//                     </button>
//                 </div>
//             </div>

//             <div className="space-y-4">
//                 <div>
//                     <label className="block text-sm font-medium mb-2 text-gray-900">Live Survey URL* :</label>
//                     <div className="flex items-center gap-2">
//                         <input
//                             type="url"
//                             value={surveyLinks.liveLink}
//                             onChange={(e) => setSurveyLinks(prev => ({ ...prev, liveLink: e.target.value }))}
//                             placeholder={LIVE_SURVEY_PLACEHOLDER}
//                             className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-gray-900"
//                         />
//                         <button
//                             onClick={() => copyToClipboard(surveyLinks.liveLink || LIVE_SURVEY_PLACEHOLDER)}
//                             className="p-2 rounded hover:opacity-80 transition"
//                             style={{ color: colors[0] }}
//                             title="Copy Link"
//                         >
//                             <Copy size={16} />
//                         </button>
//                     </div>
//                 </div>

//                 <div>
//                     <label className="block text-sm font-medium mb-2 text-gray-900">Test Survey URL :</label>
//                     <div className="flex items-center gap-2">
//                         <input
//                             type="url"
//                             value={surveyLinks.testLink}
//                             onChange={(e) => setSurveyLinks(prev => ({ ...prev, testLink: e.target.value }))}
//                             placeholder={TEST_SURVEY_PLACEHOLDER}
//                             className="flex-1 p-2 border border-gray-300 rounded text-gray-900 bg-gray-50"
//                         />
//                         <button
//                             onClick={() => copyToClipboard(surveyLinks.testLink || TEST_SURVEY_PLACEHOLDER)}
//                             className="p-2 rounded hover:opacity-80 transition"
//                             style={{ color: colors[0] }}
//                             title="Copy Link"
//                         >
//                             <Copy size={16} />
//                         </button>
//                     </div>
//                 </div>

//                 <div className="flex justify-end">
//                     <button
//                         onClick={handleSurveyLinkUpdate}
//                         className="text-white px-4 py-2 rounded hover:opacity-90 transition"
//                         style={{ backgroundColor: colors[0] }}
//                     >
//                         Update Survey Links
//                     </button>
//                 </div>
//             </div>

//             <div className="mt-8 border-t pt-6">
//                 <h3 className="text-lg font-semibold mb-4 text-gray-900">Redirect Links</h3>
//                 <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
//                     <p className="text-sm text-blue-700">
//                         <strong>📺 Advertisement Management:</strong> Use these URLs as your survey redirect links.
//                         Ads will be displayed on these pages. Go to <strong>"Ad Management"</strong> in the sidebar to create and manage advertisements.
//                     </p>
//                     <p className="text-sm text-blue-700 mt-2">
//                         <strong>💡 Note:</strong> Replace <code>[identifier]</code> with actual user IDs when implementing. Use the preview button to test with sample user IDs.
//                     </p>
//                 </div>
//                 <div className="space-y-4">
                    
//                         <div>
//                             <label className="block text-sm font-medium mb-1 text-gray-900">Complete Status:</label>
//                             <div className="flex items-center gap-2">
//                                 <div className="flex-1 p-2 text-gray-900 break-all">
//                                     {generateRedirectUrl('10', project._id)}
//                                 </div>
//                                 <button
//                                     onClick={() => copyToClipboard(generateRedirectUrl('10', project._id))}
//                                     className="p-2 rounded hover:opacity-80 transition"
//                                     style={{ color: colors[0] }}
//                                     title="Copy Template"
//                                 >
//                                     <Copy size={16} />
//                                 </button>
//                                 <button
//                                     onClick={() => {
//                                         const testUrl = `${generateRedirectUrl('10', project._id, true)}&test=true`;
//                                         window.open(testUrl, '_blank');
//                                     }}
//                                     className="p-2 rounded hover:opacity-80 transition"
//                                     style={{ color: colors[1] }}
//                                     title="Preview with Sample User (Test Mode)"
//                                 >
//                                     <Eye size={16} />
//                                 </button>
//                             </div>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium mb-1 text-gray-900">Terminate Status:</label>
//                             <div className="flex items-center gap-2">
//                                 <div className="flex-1 p-2 text-gray-900 break-all">
//                                     {generateRedirectUrl('20', project._id)}
//                                 </div>
//                                 <button
//                                     onClick={() => copyToClipboard(generateRedirectUrl('20', project._id))}
//                                     className="p-2 rounded hover:opacity-80 transition"
//                                     style={{ color: colors[0] }}
//                                     title="Copy Template"
//                                 >
//                                     <Copy size={16} />
//                                 </button>
//                                 <button
//                                     onClick={() => {
//                                         const testUrl = `${generateRedirectUrl('20', project._id, true)}&test=true`;
//                                         window.open(testUrl, '_blank');
//                                     }}
//                                     className="p-2 rounded hover:opacity-80 transition"
//                                     style={{ color: colors[1] }}
//                                     title="Preview with Sample User (Test Mode)"
//                                 >
//                                     <Eye size={16} />
//                                 </button>
//                             </div>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium mb-1 text-gray-900">Over Quota Status:</label>
//                             <div className="flex items-center gap-2">
//                                 <div className="flex-1 p-2 text-gray-900 break-all">
//                                     {generateRedirectUrl('40', project._id)}
//                                 </div>
//                                 <button
//                                     onClick={() => copyToClipboard(generateRedirectUrl('40', project._id))}
//                                     className="p-2 rounded hover:opacity-80 transition"
//                                     style={{ color: colors[0] }}
//                                     title="Copy Template"
//                                 >
//                                     <Copy size={16} />
//                                 </button>
//                                 <button
//                                     onClick={() => {
//                                         const testUrl = `${generateRedirectUrl('40', project._id, true)}&test=true`;
//                                         window.open(testUrl, '_blank');
//                                     }}
//                                     className="p-2 rounded hover:opacity-80 transition"
//                                     style={{ color: colors[1] }}
//                                     title="Preview with Sample User (Test Mode)"
//                                 >
//                                     <Eye size={16} />
//                                 </button>
//                             </div>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium mb-1 text-gray-900">Quality Term Status:</label>
//                             <div className="flex items-center gap-2">
//                                 <div className="flex-1 p-2 text-gray-900 break-all">
//                                     {generateRedirectUrl('30', project._id)}
//                                 </div>
//                                 <button
//                                     onClick={() => copyToClipboard(generateRedirectUrl('30', project._id))}
//                                     className="p-2 rounded hover:opacity-80 transition"
//                                     style={{ color: colors[0] }}
//                                     title="Copy Template"
//                                 >
//                                     <Copy size={16} />
//                                 </button>
//                                 <button
//                                     onClick={() => {
//                                         const testUrl = `${generateRedirectUrl('30', project._id, true)}&test=true`;
//                                         window.open(testUrl, '_blank');
//                                     }}
//                                     className="p-2 rounded hover:opacity-80 transition"
//                                     style={{ color: colors[1] }}
//                                     title="Preview with Sample User (Test Mode)"
//                                 >
//                                     <Eye size={16} />
//                                 </button>
//                             </div>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium mb-1 text-gray-900">Survey Close Status:</label>
//                             <div className="flex items-center gap-2">
//                                 <div className="flex-1 p-2 text-gray-900 break-all">
//                                     {generateRedirectUrl('70', project._id)}
//                                 </div>
//                                 <button
//                                     onClick={() => copyToClipboard(generateRedirectUrl('70', project._id))}
//                                     className="p-2 rounded hover:opacity-80 transition"
//                                     style={{ color: colors[0] }}
//                                     title="Copy Template"
//                                 >
//                                     <Copy size={16} />
//                                 </button>
//                                 <button
//                                     onClick={() => {
//                                         const testUrl = `${generateRedirectUrl('70', project._id, true)}&test=true`;
//                                         window.open(testUrl, '_blank');
//                                     }}
//                                     className="p-2 rounded hover:opacity-80 transition"
//                                     style={{ color: colors[1] }}
//                                     title="Preview with Sample User (Test Mode)"
//                                 >
//                                     <Eye size={16} />
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
                
//             </div>

//             {/* Postback Links Section */}
//             <div className="mt-8 border-t pt-6">
//                 <h3 className="text-lg font-semibold mb-4 text-gray-900">Postback Links</h3>
//                 <div className="space-y-3">
//                     <div>
//                         <label className="block text-sm font-medium mb-1 text-gray-900">Postback URL:</label>
//                         <input
//                             type="url"
//                             value={project.postbackLinks?.postbackURL || ''}
//                             className="w-full p-2 border border-gray-300 rounded text-gray-900 bg-gray-50"
//                             readOnly
//                         />
//                     </div>
//                     <div>
//                         <label className="block text-sm font-medium mb-1 text-gray-900">Postback Active URL:</label>
//                         <input
//                             type="url"
//                             value={project.postbackLinks?.postbackActiveURL || ''}
//                             className="w-full p-2 border border-gray-300 rounded text-gray-900 bg-gray-50"
//                             readOnly
//                         />
//                     </div>
//                 </div>
//             </div>
//         </div>
//         );
//     };

//     const SupplierMappingTab = () => (
//         <div className="max-w-[70rem] mx-auto bg-white shadow-lg rounded-xl p-8">
//             <div className="p-6 border-b flex items-center justify-between bg-gray-50">
//                 <div className="flex items-center gap-4">
//                     <span className="font-medium text-gray-700">Open for Mapping</span>
//                     <label className="relative inline-flex items-center cursor-pointer">
//                         <input
//                             type="checkbox"
//                             checked={openForMapping}
//                             onChange={(e) => {
//                                 const newCheckedState = e.target.checked;
//                                 const actionText = newCheckedState ? 'show' : 'hide';
//                                 toast.info(`Are you sure you want to ${actionText} this project from all suppliers?`, {
//                                     action: {
//                                         label: 'Yes',
//                                         onClick: async () => {
//                                             setOpenForMapping(newCheckedState);
//                                             const result = await apiCall(projectAPI.updateProject, projectId, { openForMapping: newCheckedState });
//                                             if (result.success) {
//                                                 toast.success(`Project mapping visibility updated to ${newCheckedState ? 'shown' : 'hidden'}.`);
//                                             } else {
//                                                 toast.error('Failed to update mapping visibility: ' + (result.error?.message || 'Unknown error'));
//                                                 setOpenForMapping(!newCheckedState); 
//                                             }
//                                         },
//                                     },
//                                     cancel: {
//                                         label: 'No',
//                                         onClick: () => toast.info('Mapping visibility change cancelled.'),
//                                     },
//                                     duration: 5000,
//                                 });
//                             }}
//                             className="sr-only peer"
//                         />
//                         <div 
//                             className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"
//                             style={{ 
//                                 '--tw-ring-color': colors[0] + '30',
//                                 backgroundColor: openForMapping ? colors[0] : '#d1d5db'
//                             }}
//                         ></div>
//                     </label>
//                 </div>
//                 <div className="flex items-center gap-2">
//                     {/* <button 
//                         className="text-white px-4 py-2 rounded-md flex items-center gap-2 transition hover:opacity-90"
//                         style={{ backgroundColor: colors[1] }}
//                     >
//                         <Download size={16} />
//                         Export
//                     </button> */}
//                     {/* <button
//                         onClick={handleRegenerateLinks}
//                         className="text-white px-4 py-2 rounded-md flex items-center gap-2 transition hover:opacity-90"
//                         style={{ backgroundColor: colors[0] }}
//                     >
//                         <RefreshCw size={16} />
//                         Refresh
//                     </button> */}
//                 </div>
//             </div>

//             <div className="overflow-x-auto">
//                 <table className="w-full text-sm">
//                     <thead>
//                         <tr className="text-white" style={{ backgroundColor: colors[0] }}>
//                             <th className="px-3 py-3 text-left border-r border-opacity-30 border-white">S.No.</th>
//                             <th className="px-3 py-3 text-left border-r border-opacity-30 border-white">SupplierCode</th>
//                             <th className="px-3 py-3 text-left border-r border-opacity-30 border-white">SupplierName</th>
//                             <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">Quota</th>
//                             <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">ClickQuota</th>
//                             <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">CPI</th>
//                             <th className="px-3 py-3 text-left border-r border-opacity-30 border-white">SupplierProjectId</th>
//                             <th className="px-3 py-3 text-left border-r border-opacity-30 border-white">SupplierUrl</th>
//                             <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">TestLink</th>
//                             <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">AllowTraffic</th>
//                             <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">Security</th>
//                             <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">Re Attempt</th>
//                             <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">API</th>
//                             <th className="px-3 py-3 text-center border-r border-opacity-30 border-white">Status</th>
//                             <th className="px-3 py-3 text-center">Action</th> 
//                         </tr>
//                     </thead>
//                     <tbody className="divide-y divide-gray-200">
//                         {project.suppliers?.map((supplier, index) => (
//                             <tr key={index} className="hover:bg-gray-50">
//                                 <td className="px-3 py-2 border-r text-gray-900">{index + 1}</td>
//                                 <td className="px-3 py-2 border-r font-medium" style={{ color: colors[0] }}>
//                                     {supplier.supplierCode}
//                                 </td>
//                                 <td className="px-3 py-2 border-r text-gray-900">{supplier.supplierName}</td>
//                                 <td className="px-3 py-2 border-r text-center text-gray-900">{supplier.quota || 0}</td>
//                                 <td className="px-3 py-2 border-r text-center text-gray-900">{supplier.clickQuota || 0}</td>
//                                 <td className="px-3 py-2 border-r text-center text-gray-900">${supplier.cpi || 0}</td>
//                                 <td className="px-3 py-2 border-r text-gray-900">{supplier.supplierProjectId || '-'}</td>
//                                 <td className="px-3 py-2 border-r">
//             <div className="flex items-center gap-2">
//                 <span 
//                     className="w-3 h-3 rounded-full"
//                     style={{ backgroundColor: supplier.supplierUrl ? colors[1] : '#d1d5db' }}
//                 ></span>
//                 <div className="flex-1 min-w-0">
//                     {supplier.supplierUrl ? (
//                         <span
//                             href={supplier.supplierUrl.replace('[identifier]', 'test_user_123')}
//                             target="_blank"
//                             rel="noopener noreferrer"
//                             className="text-xs hover:opacity-80 transition text-blue-600 underline block truncate max-w-xs"
//                             title={`Click to test: ${supplier.supplierUrl}`}
//                         >
//                             {supplier.supplierUrl}
//                         </span>
//                     ) : (
//                         <span className="text-xs text-gray-400">No URL</span>
//                     )}
//                     {/* Show offerId if available */}
//                     {supplier.offerId && (
//                         <div className="text-xs text-gray-500 mt-1">
//                             OfferId: {supplier.offerId}
//                         </div>
//                     )}
//                 </div>
//                 {/* Copy and Test buttons */}
//                 <div className="flex gap-1">
//                     {supplier.supplierUrl && (
//                         <>
//                             <button
//                                 onClick={() => copyToClipboard(supplier.supplierUrl)}
//                                 className="p-1 rounded hover:opacity-80 transition"
//                                 style={{ color: colors[0] }}
//                                 title="Copy URL"
//                             >
//                                 <Copy size={12} />
//                             </button>
//                             <button
//                               onClick={() => {
//                                 if (!supplier.supplierUrl) {
//                                   toast.error('Supplier URL is not set');
//                                   return;
//                                 }
                            
//                                 try {
//                                   // Replace [identifier] with test value
//                                   const testUrl = supplier.supplierUrl.replace('[identifier]', 'test_user_123');
                                
//                                   // Parse and append parameters
//                                   const url = new URL(testUrl);
//                                   url.searchParams.set('test', 'true');
//                                   url.searchParams.set('pid', projectId);
                                
//                                   if (supplier.offerId) {
//                                     url.searchParams.set('offerId', supplier.offerId);
//                                   }
                              
//                                   window.open(url.toString(), '_blank');
//                                 } catch (err) {
//                                   toast.error('Invalid URL');
//                                 }
//                               }}
//                               className="p-1 rounded hover:opacity-80 transition"
//                               style={{ color: colors[1] }}
//                               title="Test URL (Test Mode)"
//                             >
//                               <Eye size={12} />
//                             </button>

//                         </>
//                     )}
//                 </div>
//             </div>
//         </td>
                                
//                                 <td className="px-3 py-2 border-r text-center">
//                                     <input 
//                                         type="checkbox" 
//                                         checked={supplier.testLink} 
//                                         onChange={(e) => handleToggleSupplierProperty(index, 'testLink', supplier.testLink)} 
//                                         className="form-checkbox"
//                                         style={{ accentColor: colors[0] }}
//                                     />
//                                 </td>
//                                 <td className="px-3 py-2 border-r text-center">
//                                     <input 
//                                         type="checkbox" 
//                                         checked={supplier.allowTraffic} 
//                                         onChange={(e) => handleToggleSupplierProperty(index, 'allowTraffic', supplier.allowTraffic)} 
//                                         className="form-checkbox"
//                                         style={{ accentColor: colors[1] }}
//                                     />
//                                 </td>
//                                 <td className="px-3 py-2 border-r text-center">
//                                     <input 
//                                         type="checkbox" 
//                                         checked={supplier.security} 
//                                         onChange={(e) => handleToggleSupplierProperty(index, 'security', supplier.security)} 
//                                         className="form-checkbox"
//                                         style={{ accentColor: colors[3] }}
//                                     />
//                                 </td>
//                                 <td className="px-3 py-2 border-r text-center">
//                                     <input 
//                                         type="checkbox" 
//                                         checked={supplier.reAttempt} 
//                                         onChange={(e) => handleToggleSupplierProperty(index, 'reAttempt', supplier.reAttempt)} 
//                                         className="form-checkbox"
//                                         style={{ accentColor: colors[2] }}
//                                     />
//                                 </td>
//                                 <td className="px-3 py-2 border-r text-center">
//                                     <input 
//                                         type="checkbox" 
//                                         checked={supplier.api} 
//                                         onChange={(e) => handleToggleSupplierProperty(index, 'api', supplier.api)} 
//                                         className="form-checkbox"
//                                         style={{ accentColor: colors[4] }}
//                                     />
//                                 </td>
//                                 <td className="px-3 py-2 border-r text-center">
//                                     <span 
//                                         className="px-2 py-1 text-xs rounded-full font-medium text-white"
//                                         style={{ 
//                                             backgroundColor: supplier.status === 'active' ? colors[1] : colors[3] 
//                                         }}
//                                     >
//                                         {(supplier.status || (supplier.allowTraffic ? 'active' : 'inactive')).toUpperCase()}
//                                     </span>
//                                 </td>
//                                 <td className="px-3 py-2 text-center">
//                                     <div className="flex items-center justify-center gap-1">
//                                         <button 
//                                             onClick={() => {
//                                                 setSupplierForRedirectsView(supplier);
//                                                 setShowSupplierRedirectsModal(true);
//                                             }}
//                                             className="p-1 rounded hover:opacity-80 transition" 
//                                             style={{ color: colors[0] }}
//                                             title="View Redirects"
//                                         >
//                                             <Eye size={14} />
//                                         </button>
//                                         <button 
//   onClick={() => {
//     setSupplierToEdit(supplier); 
//     setShowEditSupplierForm(true); 
//     setShowAddSupplier(false);
    
//     // Pre-fill form with current values
//     setCurrentSupplierFormData({
//       supplierId: supplier._id, // This is critical
//       supplierCode: supplier.supplierCode,
//       supplierName: supplier.supplierName,
//       quota: supplier.quota,
//       clickQuota: supplier.clickQuota,
//       cpi: supplier.cpi,
//       supplierProjectId: supplier.supplierProjectId,
//       testLink: supplier.testLink,
//       allowTraffic: supplier.allowTraffic,
//       security: supplier.security,
//       reAttempt: supplier.reAttempt,
//       api: supplier.api
//     });
//   }}
//                                             className="p-1 rounded hover:opacity-80 transition" 
//                                             style={{ color: colors[1] }}
//                                             title="Edit Supplier"
//                                         >
//                                             <Edit size={14} />
//                                         </button>
//                                     </div>
//                                 </td>
//                             </tr>
//                         ))}
//                     </tbody>
//                 </table>
//             </div>

//             {/* Add Supplier Section */}
//             {showAddSupplier && (
//                 <SupplierForm
//                     initialData={{ 
//                         supplierCode: '', supplierName: '', quota: 0, clickQuota: 0, cpi: 0,
//                         supplierProjectId: '', supplierUrl: '', testLink: false, allowTraffic: true,
//                         security: false, reAttempt: false, api: false
//                     }}
//                     onSubmit={handleAddSupplier} 
//                     onCancel={() => setShowAddSupplier(false)}
//                     formTitle="Add New Supplier to Project"
//                     submitButtonText="Add Supplier"
//                     availableSuppliers={suppliers.filter(
//                     availableSupplier => !project.suppliers.some(
//                     projectSupplier => projectSupplier.supplierCode === availableSupplier.supplierCode
//                     )
//                     )} 
//                 />
//             )}

//             {/* Edit Supplier Section */}
//             {showEditSupplierForm && supplierToEdit && (
//                 <SupplierForm
//                     initialData={{
//                         ...supplierToEdit,
//                         // Ensure we have the supplierId for lookup
//                       supplierId: supplierToEdit._id 
//                   }}
//                   onSubmit={handleUpdateSupplier}
//                   onCancel={() => {
//                   setShowEditSupplierForm(false);
//                   setSupplierToEdit(null); 
//                   }}
//                   formTitle={`Edit Supplier: ${supplierToEdit.supplierName}`}
//                   submitButtonText="Update Supplier"
//                   availableSuppliers={suppliers} 
//                 />
//               )}

//             {/* "Add New Supplier" Button at the bottom */}
//             {!showAddSupplier && !showEditSupplierForm && (
//                 <div className="p-4 border-t bg-gray-50 flex justify-end">
//                     <button
//                         onClick={() => {
//                             if (!openForMapping) {
//                                 toast.error("Please enable 'Open for Mapping' to add suppliers.");
//                                 return;
//                             }
//                             setShowAddSupplier(true);
//                         }}
//                         className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
//                         disabled={!openForMapping} 
//                     >
//                         <Plus size={16} /> Add New Supplier
//                     </button>
//                 </div>
//             )}

//             {/* Message if no suppliers */}
//             {project.suppliers && project.suppliers.length === 0 && !showAddSupplier && !showEditSupplierForm && (
//                 <p className="text-center text-gray-500 py-8">No suppliers added to this project yet. Click "Add New Supplier" to get started.</p>
//             )}

//             {/* Supplier Redirects Modal */}
//             {showSupplierRedirectsModal && supplierForRedirectsView && (
//                 <SupplierRedirectsModal 
//                     supplier={supplierForRedirectsView} 
//                     onClose={() => setShowSupplierRedirectsModal(false)} 
//                     allSuppliers={suppliers}
//                 />
//             )}
//         </div>
//     );

//     const ProjectReportTab = () => (
//         <div className="max-w-[68rem] mx-auto bg-white shadow-lg rounded-xl p-8">
//           <div className="flex justify-end mb-4">
//   <button
//     onClick={handleExportReport}
//     className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
//   >
//     <Download size={16} />
//     Export Full Report
//   </button>
// </div>
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
//         {/* Changed to lg:grid-cols-5 to accommodate the new card */}
//         <div className="p-4 rounded-lg border" style={{ backgroundColor: colors[0] + '10', borderColor: colors[0] + '30' }}>
//           <h4 className="text-sm font-medium mb-2 text-gray-900">Total Starts</h4>
//           <p className="text-2xl font-bold text-gray-900">
//             {project.metrics?.totalStarts || 0}
//           </p>
//         </div>
//         <div className="p-4 rounded-lg border" style={{ backgroundColor: colors[1] + '10', borderColor: colors[1] + '30' }}>
//           <h4 className="text-sm font-medium mb-2 text-gray-900">Completes</h4>
//           <p className="text-2xl font-bold text-gray-900">
//             {project.metrics?.completes || 0}
//           </p>
//         </div>
//         <div className="p-4 rounded-lg border" style={{ backgroundColor: colors[3] + '10', borderColor: colors[3] + '30' }}>
//           <h4 className="text-sm font-medium mb-2 text-gray-900">Terminates</h4>
//           <p className="text-2xl font-bold text-gray-900">
//             {project.metrics?.terminates || 0}
//           </p>
//         </div>
//         <div className="p-4 rounded-lg border" style={{ backgroundColor: colors[2] + '10', borderColor: colors[2] + '30' }}>
//           <h4 className="text-sm font-medium mb-2 text-gray-900">Over Quota</h4>
//           <p className="text-2xl font-bold text-gray-900">
//             {project.metrics?.overQuota || 0}
//           </p>
//         </div>
//         {/* NEW: Dropouts Card */}
//         <div className="p-4 rounded-lg border" style={{ backgroundColor: (colors[4] || '#ef4444') + '10', borderColor: (colors[4] || '#ef4444') + '30' }}>
//           <h4 className="text-sm font-medium mb-2 text-gray-900">Dropouts</h4>
//           <p className="text-2xl font-bold text-gray-900">
//             {project.metrics?.dropOuts || 0}
//           </p>
//         </div>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//         <div>
//           <h4 className="text-lg font-semibold text-gray-900 mb-4">Project Progress</h4>
//           <div className="space-y-4">
//             <div className="flex justify-between">
//               <span className="text-gray-600">Sample Size:</span>
//               <span className="font-medium text-gray-900">{project.sampleSize}</span>
//             </div>
//             <div className="flex justify-between">
//               <span className="text-gray-600">Completed:</span>
//               <span className="font-medium text-gray-900">
//                 {project.metrics?.completes || 0}
//               </span>
//             </div>
//             <div className="flex justify-between">
//               <span className="text-gray-600">Remaining:</span>
//               <span className="font-medium text-gray-900">
//                 {project.sampleSize - (project.metrics?.completes || 0)}
//               </span>
//             </div>
//             <div className="w-full bg-gray-200 rounded-full h-4">
//               <div
//                 className="h-4 rounded-full transition-all duration-300"
//                 style={{
//                   width: `${Math.min(100, project.sampleSize > 0 ? ((project.metrics?.completes || 0) / project.sampleSize) * 100 : 0)}%`,
//                   backgroundColor: colors[0]
//                 }}
//               ></div>
//             </div>
//             <div className="text-sm text-gray-600">
//               {project.sampleSize > 0 ? (((project.metrics?.completes || 0) / project.sampleSize) * 100).toFixed(1) : 0}% Complete
//             </div>
//           </div>
//         </div>

//         <div>
//           <h4 className="text-lg font-semibold text-gray-900 mb-4">Project Financial Details</h4>
//           <div className="space-y-4">
//             <div className="flex justify-between">
//               <span className="text-gray-600">Project CPI:</span>
//               <span className="font-medium text-gray-900">${project.projectCPI}</span>
//             </div>
//             <div className="flex justify-between">
//               <span className="text-gray-600">Total Revenue:</span>
//               <span className="font-medium text-gray-900">
//                 ${((project.metrics?.completes || 0) * project.projectCPI).toFixed(2)}
//               </span>
//             </div>
//             <div className="flex justify-between">
//               <span className="text-gray-600">Incidence Rate:</span>
//               <span className="font-medium text-gray-900">
//                 {project.metrics?.totalStarts > 0
//                   ? (((project.metrics?.completes || 0) + (project.metrics?.overQuota || 0)) / project.metrics.totalStarts * 100).toFixed(2)
//                   : 0}%
//               </span>
//             </div>
//             <div className="flex justify-between">
//               <span className="text-gray-600">Project Status:</span>
//               <span
//                 className="font-medium capitalize"
//                 style={{ color: project.status === 'active' ? colors[1] : '#6b7280' }}
//               >
//                 {project.status}
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Additional metrics for group projects */}
//       {project.projectType === 'group' && project.childProjects?.length > 0 && (
//         <div className="mt-8">
//           <h4 className="text-lg font-semibold text-gray-900 mb-4">Child Projects Overview</h4>
//           <div className="overflow-x-auto">
//             <table className="w-full text-sm border border-gray-200 rounded-lg">
//               <thead>
//                 <tr className="text-white" style={{ backgroundColor: colors[0] }}>
//                   <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Project Name</th>
//                   <th className="px-4 py-3 text-center border-r border-opacity-30 border-white">Sample Size</th>
//                   <th className="px-4 py-3 text-center border-r border-opacity-30 border-white">Completes</th>
//                   <th className="px-4 py-3 text-center border-r border-opacity-30 border-white">Progress</th>
//                   <th className="px-4 py-3 text-center">Status</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-200">
//                 {project.childProjects.map((child, index) => (
//                   <tr key={index} className="hover:bg-gray-50">
//                     <td className="px-4 py-3 border-r font-medium text-gray-900">{child.projectName}</td>
//                     <td className="px-4 py-3 border-r text-center text-gray-900">{child.sampleSize}</td>
//                     <td className="px-4 py-3 border-r text-center text-gray-900">
//                       {child.metrics?.completes || 0}
//                     </td>
//                     <td className="px-4 py-3 border-r text-center text-gray-900">
//                       {/* Apply Math.min(100, ...) here as well for child project progress */}
//                       {child.sampleSize > 0 ? (Math.min(100, ((child.metrics?.completes || 0) / child.sampleSize) * 100)).toFixed(1) : 0}%
//                     </td>
//                     <td className="px-4 py-3 text-center">
//                       <span
//                         className="px-2 py-1 text-xs rounded-full text-white"
//                         style={{
//                           backgroundColor: child.status === 'active' ? colors[1] : '#6b7280'
//                         }}
//                       >
//                         {child.status}
//                       </span>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       )}

//       {/* NEW: Recent Sessions Table */}
//      {/* NEW: Recent Sessions Table */}
//       <div className="mt-8">
//         <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Sessions</h4>
//         {loadingSessions ? (
//           <div className="text-gray-500">Loading recent sessions...</div>
//         ) : errorSessions ? (
//           <div className="text-red-600">{errorSessions}</div>
//         ) : recentSessions.length > 0 ? (
//           <div className="overflow-x-auto">
//             <table className="w-full text-sm border border-gray-200 rounded-lg">
//               <thead>
//                 <tr className="text-white" style={{ backgroundColor: colors[0] }}>
//                   <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Identifier</th>
//                   <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Hashed Identifier</th>
//                   <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Offer ID</th>
//                   <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Supplier Name</th>
//                   <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Status</th>
//                   <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Reason</th>
//                   <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">User IP</th>
//                   <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">User Agent</th>
//                   <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Device</th>
//                   <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">Start Date/Time</th>
//                   <th className="px-4 py-3 text-left border-r border-opacity-30 border-white">End Date/Time</th>
//                   <th className="px-4 py-3 text-left">Is Test</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-200">
//                 {recentSessions.map((session) => (
//                   <tr key={session._id.$oid || session._id} className="hover:bg-gray-50">
//                     <td className="px-4 py-3 border-r font-medium text-gray-900">{session.rawIdentifier}</td>
//                     <td className="px-4 py-3 border-r font-medium text-gray-900">{session.identifier}</td>
//                     <td className="px-4 py-3 border-r text-gray-900">{session.offerId || 'N/A'}</td>
//                     <td className="px-4 py-3 border-r text-gray-900">{session.supplierName || 'N/A'}</td>
//                     <td className="px-4 py-3 border-r text-gray-900 capitalize">{session.status}</td>
//                     <td className="px-4 py-3 border-r text-gray-900">{session.reason || 'N/A'}</td>
//                     <td className="px-4 py-3 border-r text-gray-900">{session.user_ip}</td>
//                     <td className="px-4 py-3 border-r text-gray-900 truncate max-w-xs">{session.user_agent}</td>
//                     <td className="px-4 py-3 border-r text-gray-900 truncate max-w-xs">{session.deviceType}</td>
//                     <td className="px-4 py-3 border-r text-gray-900">{formatDate(session.created_at?.$date || session.created_at)}</td>
//                     <td className="px-4 py-3 border-r text-gray-900">{formatDate(session.completed_at?.$date || session.completed_at)}</td>
//                     <td className="px-4 py-3 text-gray-900">{session.isTest ? 'Yes' : 'No'}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         ) : (
//           <div className="text-gray-500">No recent sessions found for this project.</div>
//         )}
//       </div>
    
//     </div>
//   );

//     return (
//         <div className="p-4 bg-gray-50 min-h-screen">
//             {/* Header */}
//             <div className="mb-6">
//                 <div className="flex items-center justify-between mb-4">
//                     <div className="flex items-center gap-4">
//                         <button
//                             onClick={() => onNavigate('project-list')}
//                             className="font-medium hover:opacity-80 transition text-blue-600"
//                         >
//                             ← Back to Projects
//                         </button>
//                         <h2 className="text-xl font-bold text-gray-900">{project.projectName}</h2>
//                         <span
//                             className={`px-3 py-1 text-sm rounded-full font-medium text-white ${getStatusDotColorClass(project.status)}`}
//                         >
//                             {project.status?.toUpperCase()}
//                         </span>
//                     </div>
//                     <div className="flex items-center gap-3">
//                         <select
//                             value={getDisplayStatus(projectStatus)}
//                             onChange={(e) => setProjectStatus(e.target.value)}
//                             className="px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 text-gray-900"
//                         >
//                             <option value="Active">Active</option>
//                             <option value="InActive">InActive</option>
//                             <option value="RFQ">RFQ</option>
//                             <option value="Closed">Closed</option>
//                             <option value="Invoiced">Invoiced</option>
//                             <option value="Tracker">Tracker</option>
//                         </select>
//                         <button
//                             onClick={handleStatusUpdate}
//                             className="text-white font-semibold px-4 py-2 rounded-md transition hover:opacity-90"
//                             style={{ backgroundColor: colors[0] }}
//                         >
//                             Update Status
//                         </button>
//                         <button
//                             onClick={handleEditProject}
//                             className="text-white font-semibold px-4 py-2 rounded-md flex items-center gap-2 transition hover:opacity-90"
//                             style={{ backgroundColor: colors[1] }}
//                         >
//                             <Edit size={16} />
//                             Edit
//                         </button>
//                         {/* <button
//                             onClick={handleRegenerateLinks}
//                             className="text-white font-semibold px-4 py-2 rounded-md flex items-center gap-2 transition hover:opacity-90"
//                             style={{ backgroundColor: colors[2] }}
//                         >
//                             <RefreshCw size={16} />
//                             Regenerate Links
//                         </button> */}
//                     </div>
//                 </div>

//                 {/* Tabs */}
//                 <div className="flex border-b border-gray-200 bg-white rounded-t-lg overflow-hidden shadow-sm">
//                 {allowedTabs.map((tab, index) => (
//                     <button
//                         key={tab.id}
//                         onClick={() => setActiveTab(tab.id)}
//                         className="px-6 py-3 font-medium text-white transition-all duration-200 hover:opacity-90 flex-1"
//                         style={{
//                             backgroundColor: activeTab === tab.id ? colors[index] : '#6B7280'
//                         }}
//                     >
//                         {tab.label}
//                     </button>
//                 ))}
//             </div>
//             </div>

//             {/* Tab Content */}
//             <div className="mb-6">
//                 {activeTab === 'detail' && <ProjectDetailTab />}
//                 {activeTab === 'survey' && <SurveyLinkTab />}
//                 {activeTab === 'supplier' && <SupplierMappingTab />}
//                 {activeTab === 'report' && <ProjectReportTab />}
//             </div>
//         </div>
//     );
// };

// export default ProjectDetail;