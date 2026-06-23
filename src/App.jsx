import React, { useState, useEffect, useRef } from 'react';
import { Trash2, CheckCircle2, AlertCircle, Loader2, ChevronDown, X, Lock } from 'lucide-react';
import Select from "react-select";

const PRODUCT_TYPES = [
  'Alloy', 'Carpet', 'Carpet TS', 'Furniture', 'Loose Furniture', 'Accessories',
  'Sonidoa', 'Seating', 'Feltech', 'HM PODS', 'Framery PODS',
  'Neuron Activation', 'Uni Acoustic', 'E3', 'Electrical Accessories (CJ)', 'Electrical Accessories (CMS)'
];

// ─── EMAIL ALLOWLIST FOR PRODUCT TYPES ──────────────────────────────────
const EMAIL_ALLOWLIST = {
  'Alloy': ['john.doe@wpsindia.co.in', 'jane.smith@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'Carpet': ['jane.smith@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'Carpet TS': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in', 'info@wpsindia.co.in'],
  'Furniture': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'Loose Furniture': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'Sonidoa': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'Seating': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'Feltech': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'HM PODS': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'Framery PODS': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'Neuron Activation': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'Uni Acoustic': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'E3': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'Electrical Accessories (CJ)': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in'],
  'Electrical Accessories (CMS)': ['john.doe@wpsindia.co.in', 'admin@wpsindia.co.in'],
};

const FORM_FIELDS = [
  { name: 'projectName', label: 'Project Name', type: 'text', placeholder: '', required: true, isreadonly: true },
  { name: 'productType', label: 'Product Type', type: 'text', placeholder: '', required: true, isreadonly: true },
  { name: 'architect', label: 'Architect', type: 'text', placeholder: '', required: false, isreadonly: false },
  { name: 'contractor', label: 'Contractor', type: 'text', placeholder: '', required: false, isreadonly: false },
  { name: 'pmc', label: 'PMC', type: 'text', placeholder: '', required: false, isreadonly: false },
  { name: 'projectSize', label: 'Project Size (Sqft)', type: 'number', placeholder: '0', required: false, isreadonly: false },
  { name: 'inquiryReceivedDate', label: 'Inquiry Received Date', type: 'date', required: false, isreadonly: false },
  { name: 'quotedForEnquiry', label: 'Quoted for the Enquiry', type: 'select', options: ['Yes', 'No'], required: false, isreadonly: false },
  { name: 'quotedDate', label: 'Quoted Date', type: 'date', required: false, isreadonly: false },
  { name: 'valueWithoutGst', label: 'Value without GST (₹)', type: 'number', placeholder: '0', required: false, isreadonly: false },
  { name: 'expectedMonthofClosure', label: 'Expected Month of Closure', type: 'date', placeholder: '0', required: false, isreadonly: false },
  { name: 'salesperson', label: 'Salesperson', type: 'userlookup', required: false, isreadonly: false },
  { name: 'status', label: 'Status', type: 'select', options: ['Won', 'Loss', 'Pending', 'Quotation Sent'], required: false, isreadonly: false },
  { name: 'lostto', label: 'Lost To', type: 'textarea', placeholder: 'Enter competitor name or reason for losing this deal', required: false, isreadonly: false, showWhen: 'status=Loss' },
  { name: 'remarks', label: 'Remarks', type: 'textarea', placeholder: '', required: false, isreadonly: false }
];

// ─── Helper Functions ─────────────────────────────────────────────────────

const isUserAllowedForProduct = (userEmail, productType) => {
  if (!userEmail) return false;
  if (!EMAIL_ALLOWLIST[productType]) return true;
  return EMAIL_ALLOWLIST[productType].includes(userEmail);
};

const createFieldName = (productType, fieldName) => {
  if (!productType || !fieldName) return '';
  const cleanedProductType = productType.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
  const fieldPascal = fieldName.replace(/([A-Z])/g, '_$1').replace(/^\w/, c => c.toUpperCase()).replace(/_([a-z])/g, (g) => `_${g[1].toUpperCase()}`);
  let fullFieldName = `${cleanedProductType}_${fieldPascal}`;

  if (fullFieldName.endsWith('_Project_Size')) {
    if (['Alloy', 'Carpet', 'Furniture'].includes(cleanedProductType)) fullFieldName += '_Sqft';
  }
  if (fullFieldName.endsWith('_Inquiry_Received_Date')) {
    if (cleanedProductType === 'Electrical') return 'Electrical_Received_Date';
    if (cleanedProductType === 'Loose_Furniture') return 'Loose_furniture_Inquiry_Received_Date';
  }
  return fullFieldName;
};

const mapTopLevelCRMData = (crmRecord) => {
  const fieldMapping = {
    'Name': 'projectName', 'Architect': 'architect', 'Contractor': 'contractor', 'PMC': 'pmc',
    'Project_Size_Sqft': 'projectSize', 'Inquiry_Date': 'inquiryReceivedDate', 'Quoted_for_the_Enquiry': 'quotedForEnquiry',
    'RFQ_Date': 'quotedDate', 'Value_without_GST': 'valueWithoutGst', 'Salesperson_Assigned': 'salesperson',
    'Status': 'status', 'Remarks': 'remarks'
  };
  const formData = {};
  Object.entries(fieldMapping).forEach(([crmField, formField]) => {
    let value = crmRecord[crmField];
    if (crmField === 'Salesperson_Assigned' && typeof value === 'object') value = value?.name || '';
    formData[formField] = (value !== null && value !== undefined) ? value : '';
  });
  return formData;
};

const buildProductFormInstance = (productType = '', initialData = null, crmRecordId = null) => {
  const defaultFormData = FORM_FIELDS.reduce((acc, field) => {
    acc[field.name] = initialData ? (initialData[field.name] || '') : '';
    return acc;
  }, {});

  return {
    id: productType ? `prod_${productType.replace(/\s+/g, '_')}` : `default_${Date.now()}`,
    productType: productType,
    formData: defaultFormData,
    isExisting: !!crmRecordId,
    crmRecordId: crmRecordId || null,
    isDefault: !productType,
    isDirty: false
  };
};

const mapCRMDataToForms = (crmRecords) => {
  const forms = [];
  crmRecords.forEach(record => {
    const productTypes = Array.isArray(record.types) ? record.types : (record.Product_Type ? [record.Product_Type] : []);
    productTypes.forEach(productType => {
      const formData = {};
      FORM_FIELDS.forEach(field => {
        if (field.name === 'projectName') {
          const expectedProjectField = createFieldName(productType, 'projectName');
          const exactProjectKey = Object.keys(record).find(key => key.toLowerCase() === expectedProjectField.toLowerCase());
          formData['projectName'] = exactProjectKey ? record[exactProjectKey] : (record['Name'] || '');
          return;
        }
        if (field.name === 'productType') {
          if (field.name === 'productType') {
            formData.productType = productType;
            return;
          }
        }
        const expectedApiField = createFieldName(productType, field.name);
        const exactRecordKey = Object.keys(record).find(key => key.toLowerCase() === expectedApiField.toLowerCase());
        let productSpecificValue = exactRecordKey ? record[exactRecordKey] : null;
        formData[field.name] = (productSpecificValue !== null && productSpecificValue !== undefined && productSpecificValue !== '') ? productSpecificValue : '';
      });

      forms.push({
        id: `crm_${record.id}_${productType.replace(/\s+/g, '_')}`,
        productType,
        formData,
        isExisting: true,
        crmRecordId: record.id,
        isDefault: false,
        isDirty: false
      });
    });
  });
  return forms;
};

// ─── Multi-Select Dropdown Component ──────────────────────────────────────
function MultiSelectDropdown({ selected, onChange, userEmail }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleSelect = (type) => {
    if (!isUserAllowedForProduct(userEmail, type)) return;
    if (selected.includes(type)) {
      onChange(selected.filter(t => t !== type));
    } else {
      onChange([...selected, type]);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="min-h-[38px] w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-white flex flex-wrap gap-1.5 items-center justify-between cursor-pointer focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-400 transition-all"
      >
        <div className="flex flex-wrap gap-1.5 items-center">
          {selected.length === 0 && <span className="text-xs text-slate-400">Select Product Types...</span>}
          {selected.map(type => (
            <span key={type} className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-medium px-2 py-0.5 rounded-md">
              {type}
              <X className="w-3 h-3 cursor-pointer hover:text-blue-900" onClick={(e) => { e.stopPropagation(); toggleSelect(type); }} />
            </span>
          ))}
        </div>
        <ChevronDown className="w-4 h-4 text-slate-400" />
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto p-1.5 space-y-0.5">
          {PRODUCT_TYPES.map(type => {
            const isSelected = selected.includes(type);
            const isAllowed = isUserAllowedForProduct(userEmail, type);
            return (
              <div
                key={type}
                onClick={() => isAllowed && toggleSelect(type)}
                className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors ${!isAllowed ? 'opacity-50 cursor-not-allowed bg-slate-50 text-slate-400' : isSelected ? 'bg-blue-600 text-white cursor-pointer' : 'hover:bg-slate-50 text-slate-700 cursor-pointer'}`}
                title={!isAllowed ? `Access restricted for ${type}` : ''}
              >
                <div className="flex items-center gap-2">
                  <span>{type}</span>
                  {!isAllowed && <Lock className="w-3 h-3" />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────
export default function EnhancedSalesDeskForm() {
  let dealId = window.BOMID;
  const [productForms, setProductForms] = useState([buildProductFormInstance()]);
  const [crmBackupForms, setCrmBackupForms] = useState([]); // 🔥 Backs up loaded CRM data
  const [selectedProductTypes, setSelectedProductTypes] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState({ type: '', message: '' });
  const [hasExistingData, setHasExistingData] = useState(false);
  const [existingRecordsCount, setExistingRecordsCount] = useState(0);
  const [userEmail, setUserEmail] = useState(null);
  const [accessDeniedProducts, setAccessDeniedProducts] = useState([]);

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: '', message: '' }), 7000);
  };

  const fetchExistingCRMData = async (dealId) => {
    if (!dealId) {
      setIsLoadingData(false);
      return;
    }
    setIsLoadingData(true);

    try {
      if (!window.ZOHO?.CRM?.API?.getRecord) {
        console.warn('⚠️ Zoho CRM API not available');
        setIsLoadingData(false);
        return;
      }

      const response = await window.ZOHO.CRM.API.getRecord({
        Entity: 'Sales_Desk',
        RecordID: `${dealId}`
      });

      if (response?.data && response.data.length > 0) {
        const crmData = response.data[0];
        const defaultFormData = mapTopLevelCRMData(crmData);
        const mappedForms = mapCRMDataToForms([response.data[0]]);
        const productTypes = Array.isArray(crmData.types) ? crmData.types : [];

        if (mappedForms.length > 0 || Object.values(defaultFormData).some(v => v)) {
          setHasExistingData(true);
          setExistingRecordsCount(mappedForms.length);

          const defaultFormWithData = buildProductFormInstance();
          defaultFormWithData.formData = defaultFormData;

          setProductForms([defaultFormWithData, ...mappedForms]);
          setCrmBackupForms(mappedForms); // 🔥 Save backup data here
          setSelectedProductTypes(productTypes);

          showNotification('success', `Loaded historical configuration data from Zoho CRM`);
        }
      }
    } catch (err) {
      console.error('❌ CRM Load Error:', err);
    } {
      setIsLoadingData(false);
    }
  };

  const fecthUserlist = async () => {
    try {
      if (!window.ZOHO?.CRM?.API?.getAllRecords) return;
      const response = await window.ZOHO.CRM.API.getAllRecords({ Entity: 'users' });
      if (response?.users) {
        const filteredUsers = response.users
          .filter(user => user.status === "active" && user.full_name !== "Admin ID" && !user.email?.includes("info@wpsindia.co.in"))
          .map(user => ({ id: user.id, name: user.full_name }));
        setUsers(filteredUsers);
      }
    } catch (err) {
      console.error('❌ User Fetch Error:', err);
    }
  };

  const getCurrentUser = async () => {
    try {
      const data = await window.ZOHO.CRM.CONFIG.getCurrentUser();
      return data.users?.[0]?.email || "";
    } catch (error) {
      return "";
    }
  };

  // ─── Handle Product Type Selection (Fixed Data Retention) ─────────────────
  const handleMultiSelectChange = (newSelectedTypes) => {
    setSelectedProductTypes(newSelectedTypes);

    setProductForms(currentForms => {
      const defaultForm = currentForms[0];

      // 1. Capture user changes in current working items to prevent data loss mid-session
      const activeFormsMap = new Map(
        currentForms.slice(1).filter(f => f.productType).map(f => [f.productType, f])
      );

      // 2. Create the backup lookup table from the database values
      const backupFormsMap = new Map(
        crmBackupForms.map(f => [f.productType, f])
      );

      // 3. Rebuild forms array while retaining old configurations if available
      const updatedProductForms = newSelectedTypes.map(type => {
        if (activeFormsMap.has(type)) {
          return activeFormsMap.get(type); // Return form if it's currently on screen
        }
        if (backupFormsMap.has(type)) {
          return JSON.parse(JSON.stringify(backupFormsMap.get(type))); // 🔥 Restore from CRM base state
        }
        const defaultProjectName =
          currentForms[0]?.formData?.projectName || "";

        const newForm = buildProductFormInstance(type);

        newForm.formData.projectName = defaultProjectName;

        return newForm;
      });

      return [defaultForm, ...updatedProductForms];
    });
  };

  useEffect(() => {
    setTimeout(async () => {
      const email = await getCurrentUser();
      setUserEmail(email);
      fetchExistingCRMData(window.BOMID);
      fecthUserlist();

      const restricted = PRODUCT_TYPES.filter(type => !isUserAllowedForProduct(email, type));
      setAccessDeniedProducts(restricted);
    }, 1000);
  }, []);

  const handleFieldChange = (formId, fieldName, value) => {
    setProductForms(prev =>
      prev.map(form => (form.id === formId ? { ...form, formData: { ...form.formData, [fieldName]: value }, isDirty: true } : form))
    );
  };

  const removeProductForm = (formId, productType) => {
    setProductForms(prev => prev.filter(f => f.id !== formId));
    setSelectedProductTypes(prev => prev.filter(t => t !== productType));
  };

  /**
 * Creates API payload for both create and update operations
 */
  const createAPIPayload = (productType, formData, dealId, crmRecordId = null) => {
    const payload = {
      Product_Type: productType,
    };

    // Add deal reference
    if (dealId) {
      payload.Deal = { id: dealId };
      payload.id = dealId;
      payload.types = selectedProductTypes;
    }

    // Add record ID for updates
    // if (crmRecordId) {
    //   payload.id = crmRecordId;
    // }

    // Map form fields to API field names
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== null && value !== '' && value !== undefined) {
        const apiFieldName = createFieldName(productType, key);
        if (apiFieldName) {
          payload[apiFieldName] = value;
        }
      }
    });

    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Get forms to submit (exclude default form)
    // const formsToSubmit = productForms.filter(f => !f.isDefault);

    const formsToSubmit = productForms.filter(
      (f) => !f.isDefault && (f.isDirty || !f.isExisting)
    );
    // Validation
    const errors = [];
    formsToSubmit.forEach((form, index) => {
      if (!form.formData.projectName?.trim()) {
        errors.push(`Product ${index + 1} (${form.productType}): Project Name is required`);
      }
    });

    if (errors.length > 0) {
      showNotification('error', errors.join(' | '));
      return;
    }

    if (formsToSubmit.length === 0) {
      showNotification('error', 'Add at least one product to save');
      return;
    }

    setIsSubmitting(true);
    let successCount = 0;
    const failedForms = [];

    try {
      // Submit each form individually with proper error handling
      for (const form of formsToSubmit) {
        // Create single payload per form (not multiple)
        const payload = createAPIPayload(
          form.productType,
          form.formData,
          dealId,
          form.crmRecordId  // If crmRecordId exists, it will be included for update
        );

        const fieldRenameMap = {
          Electrical_Accessories_CMS_Expected_Monthof_Closure:
            "Electrical_Accessories_CMS_Expected_Monthof_Closur",
        };

        Object.entries(fieldRenameMap).forEach(([oldKey, newKey]) => {
          if (payload[oldKey] !== undefined) {
            payload[newKey] = payload[oldKey];
            delete payload[oldKey];
          }
        });

        console.log(payload);

        console.log(`📤 Submitting ${form.productType}:`, payload);

        // return;

        try {
          if (window.ZOHO?.CRM?.API) {
            // ALWAYS use updateRecord - Zoho handles create or update automatically
            // If record ID exists, it updates; if not, it creates
            await window.ZOHO.CRM.API.updateRecord({
              Entity: 'Sales_Desk',
              APIData: payload,
              Trigger: ['workflow']
            });
            console.log(`✅ ${form.productType} saved successfully`);
            successCount++;
          } else {
            // Mock mode (for testing without Zoho)
            console.log('🎭 Mock Mode - Payload would be sent:', payload);
            successCount++;
          }
        } catch (formErr) {
          console.error(`❌ Error saving ${form.productType}:`, formErr);
          failedForms.push(form.productType);
        }
      }

      // Show final result
      if (failedForms.length === 0) {
        const msg = `✅ Success! Saved ${successCount} product${successCount !== 1 ? 's' : ''}`;
        showNotification('success', msg);
      } else {
        const msg = `⚠️ Partial Success. Saved: ${successCount}. Failed: ${failedForms.join(', ')}`;
        showNotification('error', msg);
      }
      if (failedForms.length === 0) {
        setProductForms(prev =>
          prev.map(form => ({
            ...form,
            isDirty: false,
          }))
        );
      }

    } catch (err) {
      console.error('❌ Submission Error:', err);
      showNotification('error', 'Submission failed. Check console for details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderFormField = (form, field, isReadOnly, isAccessDenied) => {
    const value = form.formData[field.name] || '';
    const fieldId = `${form.id}_${field.name}`;
    const classes = 'w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all';

    if (field.showWhen) {
      const [conditionField, conditionValue] = field.showWhen.split('=');
      if (form.formData[conditionField] !== conditionValue) return null;
    }

    const isFieldDisabled = isReadOnly || field.isreadonly || isAccessDenied;

    if (field.type === 'select') {
      return (
        <select key={fieldId} value={value} onChange={(e) => handleFieldChange(form.id, field.name, e.target.value)} className={`${classes} ${isAccessDenied ? 'bg-slate-100 opacity-60' : ''}`} disabled={isFieldDisabled}>
          <option value="">Select {field.label}</option>
          {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      );
    }

    if (field.type === "userlookup") {
      return (
        <Select
          options={users.map(user => ({ value: user.id, label: user.name }))}
          value={typeof value === 'string' && value ? (users.find(u => u.name === value) ? { value: users.find(u => u.name === value)?.id, label: value } : null) : null}
          onChange={(selected) => handleFieldChange(form.id, field.name, selected?.label || '')}
          placeholder="Search Salesperson..."
          isSearchable
          isDisabled={isFieldDisabled}
          className={isAccessDenied ? 'opacity-60' : ''}
        />
      );
    }

    if (field.type === 'textarea') {
      return <textarea key={fieldId} value={value} disabled={isFieldDisabled} placeholder={field.placeholder} onChange={(e) => handleFieldChange(form.id, field.name, e.target.value)} className={`${classes} resize-none ${isAccessDenied ? 'bg-slate-100 opacity-60' : ''}`} />;
    }

    return <input key={fieldId} type={field.type} value={value} disabled={isFieldDisabled} placeholder={field.placeholder} onChange={(e) => handleFieldChange(form.id, field.name, e.target.value)} className={`${classes} ${isAccessDenied ? 'bg-slate-100 opacity-60' : ''}`} />;
  };


  const canSubmit = productForms.slice(1).length > 0 &&
    productForms.slice(1).every(f => f.formData.projectName?.trim());

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 font-sans">
      <div className="space-y-5 max-w-6xl mx-auto">
        {accessDeniedProducts.length > 0 && !isLoadingData && (
          <div className="flex items-start gap-3 border border-amber-200 rounded-xl p-4 text-sm font-medium bg-amber-50 text-amber-800">
            <Lock className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold">🔒 Limited Access</p>
              <p className="text-xs mt-1">You cannot edit these product types: <span className="font-semibold">{accessDeniedProducts.join(', ')}</span></p>
            </div>
          </div>
        )}

        {isLoadingData && (
          <div className="flex items-center justify-center p-4 bg-blue-50 text-blue-700 text-xs font-semibold rounded-xl border border-blue-200 animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin mr-2" /> Loading CRM data...
          </div>
        )}

        {notification.message && !isLoadingData && (
          <div className={`flex items-center gap-3 border rounded-xl p-4 text-sm font-medium ${notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
            {notification.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col">
            <label className="text-xs font-semibold text-slate-600 mb-1.5">Product Types</label>
            <MultiSelectDropdown selected={selectedProductTypes} onChange={handleMultiSelectChange} userEmail={userEmail} />
          </div>

          {productForms.slice(1).map((form, index) => {
            const userHasAccess = isUserAllowedForProduct(userEmail, form.productType);
            return (
              <div key={form.id} className={`relative border-2 rounded-2xl p-6 shadow-sm ${!userHasAccess ? 'border-amber-200 bg-amber-50' : 'border-slate-200 bg-white'}`}>
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                  <div className={`absolute -top-3 left-4 px-2.5 py-0.5 text-white text-[10px] font-bold rounded-md ${!userHasAccess ? 'bg-amber-600' : 'bg-slate-800'}`}>
                    📋 {form.productType} {!userHasAccess && ' 🔒 LOCKED'}
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">Form #{index + 1}</span>
                    {form.isExisting && <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-0.5 border border-emerald-200 rounded-md">✓ CRM Synced</span>}
                  </div>
                  <button type="button" onClick={() => removeProductForm(form.id, form.productType)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {FORM_FIELDS.map(field => (
                    <div key={field.name} className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-slate-500">{field.label}</label>
                      {renderFormField(form, field, false, !userHasAccess)}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* SUBMIT SECTION */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          {selectedProductTypes.length > 0 && (
            <div className="flex justify-end gap-3 p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
              {/* <button
                type="button"
                onClick={() => {
                  setProductForms([buildProductFormInstance()]);
                  setSelectedProductTypes([]);
                }}
                className="px-4 py-2.5 rounded-lg text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 transition-all"
              >
                Reset Form
              </button> */}

              <button
                type="submit"
                disabled={!canSubmit || isSubmitting}
                className={`px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${!canSubmit || isSubmitting
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md active:scale-95'
                  }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Save & Sync to CRM
                  </>
                )}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}