// import React, { useState, useEffect, useRef } from 'react';
// import { Trash2, CheckCircle2, AlertCircle, Loader2, ChevronDown, X, Plus } from 'lucide-react';
// import Select from "react-select";

// const PRODUCT_TYPES = [
//   'Alloy', 'Carpet', 'Furniture', 'Loose Furniture', 'Accessories',
//   'Sonidoa', 'Seating', 'Feltech', 'HM PODS', 'Framery PODS',
//   'Neuron Activation', 'Uni Acoustic', 'E3', 'Electrical'
// ];

// const FORM_FIELDS = [
//   { name: 'projectName', label: 'Project Name', type: 'text', placeholder: '', required: true, isreadonly: true },
//   { name: 'architect', label: 'Architect', type: 'text', placeholder: '', required: false, isreadonly: false },
//   { name: 'contractor', label: 'Contractor', type: 'text', placeholder: '', required: false, isreadonly: false },
//   { name: 'pmc', label: 'PMC', type: 'text', placeholder: '', required: false, isreadonly: false },
//   { name: 'projectSize', label: 'Project Size (Sqft)', type: 'number', placeholder: '0', required: false, isreadonly: false },
//   { name: 'inquiryReceivedDate', label: 'Inquiry Received Date', type: 'date', required: false, isreadonly: false },
//   { name: 'quotedForEnquiry', label: 'Quoted for the Enquiry', type: 'select', options: ['Yes', 'No'], required: false, isreadonly: false },
//   { name: 'quotedDate', label: 'Quoted Date', type: 'date', required: false, isreadonly: false },
//   { name: 'valueWithoutGst', label: 'Value without GST (₹)', type: 'number', placeholder: '0', required: false, isreadonly: false },
//   { name: 'exptmontheclosure', label: 'Expected Month of Closure', type: 'date', placeholder: '0', required: false, isreadonly: false },
//   { name: 'salesperson', label: 'Salesperson', type: 'userlookup', required: false, isreadonly: false },
//   { name: 'status', label: 'Status', type: 'select', options: ['Won', 'Lost', 'Pending', 'Quotation Sent'], required: false, isreadonly: false },
//   { name: 'lostto', label: 'Lost To', type: 'textarea', placeholder: '', required: false, isreadonly: false },
//   { name: 'remarks', label: 'Remarks', type: 'textarea', placeholder: '', required: false, isreadonly: false }
// ];

// // ─── Helper Functions ─────────────────────────────────────────────────────

// /**
//  * Converts camelCase field name to API format: ProductType_FIELD_NAME
//  * Example: createFieldName('Alloy', 'projectName') => 'Alloy_PROJECT_NAME'
//  */
// const createFieldName = (productType, fieldName) => {
//   if (!productType || !fieldName) return '';

//   // 1. Handle spaces and special chars in product types (e.g., "Loose Furniture" -> "Loose_Furniture")
//   const cleanedProductType = productType
//     .replace(/\s+/g, '_')
//     .replace(/[^a-zA-Z0-9_]/g, '');

//   // 2. Convert camelCase field name to Capitalized_Snake_Case (e.g., 'projectName' -> 'Project_Name')
//   const fieldPascal = fieldName
//     .replace(/([A-Z])/g, '_$1') // Insert underscore before capital letters
//     .replace(/^\w/, c => c.toUpperCase()) // Capitalize first letter
//     .replace(/_([a-z])/g, (g) => `_${g[1].toUpperCase()}`); // Capitalize characters after internal underscores

//   // 3. Fix structural naming inconsistencies present in Zoho Layout definitions
//   let fullFieldName = `${cleanedProductType}_${fieldPascal}`;

//   // Custom structural fixes based on actual layout schema
//   if (fullFieldName.endsWith('_Project_Size')) {
//     // Some layouts suffix with Sqft, some don't. Let's force consistency or match known variants
//     if (['Alloy', 'Carpet', 'Furniture'].includes(cleanedProductType)) {
//       fullFieldName += '_Sqft';
//     }
//   }
//   if (fullFieldName.endsWith('_Inquiry_Received_Date')) {
//     // If layout uses shorthand 'Received_Date' or 'Inquiry_Date'
//     if (cleanedProductType === 'Electrical') return 'Electrical_Received_Date';
//     if (cleanedProductType === 'Loose_Furniture') return 'Loose_furniture_Inquiry_Received_Date'; // Note lowercase 'f' in your JSON
//   }

//   return fullFieldName;
// };

// /**
//  * Maps top-level CRM fields to default form fields (Global fallback dictionary)
//  */
// const mapTopLevelCRMData = (crmRecord) => {
//   const fieldMapping = {
//     'Name': 'projectName',
//     'Architect': 'architect',
//     'Contractor': 'contractor',
//     'PMC': 'pmc',
//     'Project_Size_Sqft': 'projectSize',
//     'Inquiry_Date': 'inquiryReceivedDate',
//     'Quoted_for_the_Enquiry': 'quotedForEnquiry',
//     'RFQ_Date': 'quotedDate',
//     'Value_without_GST': 'valueWithoutGst',
//     'Salesperson_Assigned': 'salesperson',
//     'Status': 'status',
//     'Remarks': 'remarks'
//   };

//   const formData = {};

//   Object.entries(fieldMapping).forEach(([crmField, formField]) => {
//     let value = crmRecord[crmField];

//     if (crmField === 'Salesperson_Assigned' && typeof value === 'object' && value?.name) {
//       value = value.name;
//     }

//     formData[formField] = (value !== null && value !== undefined) ? value : '';
//   });

//   return formData;
// };

// /**
//  * Creates API payload for both create and update operations
//  */
// const createAPIPayload = (productType, formData, dealId, crmRecordId = null) => {
//   const payload = {
//     Product_Type: productType,
//   };

//   // Add deal reference
//   if (dealId) {
//     payload.Deal = { id: dealId };
//   }

//   // Add record ID for updates
//   if (crmRecordId) {
//     payload.id = crmRecordId;
//   }

//   // Map form fields to API field names
//   Object.entries(formData).forEach(([key, value]) => {
//     if (value !== null && value !== '' && value !== undefined) {
//       const apiFieldName = createFieldName(productType, key);
//       if (apiFieldName) {
//         payload[apiFieldName] = value;
//       }
//     }
//   });

//   return payload;
// };

// /**
//  * Build a new product form instance with empty or provided data
//  */
// const buildProductFormInstance = (productType = '', initialData = null, crmRecordId = null) => {
//   const defaultFormData = FORM_FIELDS.reduce((acc, field) => {
//     acc[field.name] = initialData ? (initialData[field.name] || '') : '';
//     return acc;
//   }, {});

//   return {
//     id: productType ? `prod_${productType}_${Date.now()}` : `default_${Date.now()}`,
//     productType: productType,
//     formData: defaultFormData,
//     isExisting: !!crmRecordId,
//     crmRecordId: crmRecordId || null,
//     isDefault: !productType,
//     isDirty: false
//   };
// };

// // ─── Multi-Select Dropdown Component ──────────────────────────────────────


// /**
//  * Maps CRM records to form structures.
//  * Shows data if it explicitly exists for the product; otherwise, leaves it blank.
//  */
// const mapCRMDataToForms = (crmRecords) => {
//   const forms = [];

//   crmRecords.forEach(record => {
//     const productTypes = Array.isArray(record.types)
//       ? record.types
//       : (record.Product_Type ? [record.Product_Type] : []);

//     productTypes.forEach(productType => {
//       const formData = {};

//       FORM_FIELDS.forEach(field => {
//         // Special Case: Product forms can still inherit the main project name if needed,
//         // or look for their specific product project name.
//         if (field.name === 'projectName') {
//           const expectedProjectField = createFieldName(productType, 'projectName');
//           const exactProjectKey = Object.keys(record).find(
//             key => key.toLowerCase() === expectedProjectField.toLowerCase()
//           );
//           formData['projectName'] = exactProjectKey ? record[exactProjectKey] : (record['Name'] || '');
//           return;
//         }

//         // Generate the expected layout field name (e.g., 'Alloy_Architect')
//         const expectedApiField = createFieldName(productType, field.name);

//         // Find the case-exact key inside the JSON response
//         const exactRecordKey = Object.keys(record).find(
//           key => key.toLowerCase() === expectedApiField.toLowerCase()
//         );

//         let productSpecificValue = exactRecordKey ? record[exactRecordKey] : null;

//         // Strict mapping: If data exists, show it. Otherwise, keep it completely empty.
//         if (productSpecificValue !== null && productSpecificValue !== undefined && productSpecificValue !== '') {
//           formData[field.name] = productSpecificValue;
//         } else {
//           formData[field.name] = ''; // Keep it blank
//         }
//       });

//       forms.push({
//         id: `crm_${record.id}_${productType.replace(/\s+/g, '_')}`,
//         productType,
//         formData,
//         isExisting: true,
//         crmRecordId: record.id,
//         isDefault: false,
//         isDirty: false
//       });
//     });
//   });

//   return forms;
// };

// function MultiSelectDropdown({ selected, onChange, availableTypes }) {
//   const [isOpen, setIsOpen] = useState(false);
//   const containerRef = useRef(null);

//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (containerRef.current && !containerRef.current.contains(e.target)) {
//         setIsOpen(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   const toggleSelect = (type) => {
//     if (selected.includes(type)) {
//       onChange(selected.filter(t => t !== type));
//     } else {
//       onChange([...selected, type]);
//     }
//   };

//   return (
//     <div ref={containerRef} className="relative w-full">
//       <div
//         onClick={() => setIsOpen(!isOpen)}
//         className="min-h-[38px] w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-white flex flex-wrap gap-1.5 items-center justify-between cursor-pointer focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-400 transition-all"
//       >
//         <div className="flex flex-wrap gap-1.5 items-center">
//           {selected.length === 0 && (
//             <span className="text-xs text-slate-400">Select Product Types...</span>
//           )}
//           {selected.map(type => (
//             <span
//               key={type}
//               className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-medium px-2 py-0.5 rounded-md"
//             >
//               {type}
//               <X
//                 className="w-3 h-3 cursor-pointer hover:text-blue-900"
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   toggleSelect(type);
//                 }}
//               />
//             </span>
//           ))}
//         </div>
//         <ChevronDown className="w-4 h-4 text-slate-400" />
//       </div>

//       {isOpen && (
//         <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto p-1.5 space-y-0.5">
//           {PRODUCT_TYPES.map(type => {
//             const isSelected = selected.includes(type);
//             return (
//               <div
//                 key={type}
//                 onClick={() => toggleSelect(type)}
//                 className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${isSelected
//                   ? 'bg-blue-600 text-white'
//                   : 'hover:bg-slate-50 text-slate-700'
//                   }`}
//               >
//                 {type}
//               </div>
//             );
//           })}
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── Main Component ─────────────────────────────────────────────────────────

// export default function EnhancedSalesDeskForm() {
//   let dealId = window.BOMID;
//   const [productForms, setProductForms] = useState([buildProductFormInstance()]);
//   const [selectedProductTypes, setSelectedProductTypes] = useState([]);
//   const [users, setUsers] = useState([]);
//   const [isLoadingData, setIsLoadingData] = useState(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [notification, setNotification] = useState({ type: '', message: '' });
//   const [hasExistingData, setHasExistingData] = useState(false);
//   const [existingRecordsCount, setExistingRecordsCount] = useState(0);

//   const showNotification = (type, message) => {
//     setNotification({ type, message });
//     setTimeout(() => setNotification({ type: '', message: '' }), 7000);
//   };

//   // ─── Fetch Existing Data From CRM ─────────────────────────────────────────
//   const fetchExistingCRMData = async (dealId) => {
//     if (!dealId) {
//       setIsLoadingData(false);
//       return;
//     }

//     setIsLoadingData(true);

//     try {
//       // Check if Zoho CRM API is available
//       if (!window.ZOHO?.CRM?.API?.getRecord) {
//         console.warn('⚠️ Zoho CRM API not available');
//         setIsLoadingData(false);
//         setHasExistingData(false);
//         return;
//       }

//       const response = await window.ZOHO.CRM.API.getRecord({
//         Entity: 'Sales_Desk',
//         RecordID: `${dealId}`
//       });

//       console.log('✅ CRM Response:', response);

//       if (response?.data && response.data.length > 0) {
//         const crmData = response.data[0];
//         console.log('📊 Existing CRM Record Found:', crmData);

//         // Extract top-level fields for default form
//         const defaultFormData = mapTopLevelCRMData(crmData);

//         // Map product-specific forms
//         const mappedForms = mapCRMDataToForms([crmData]);

//         // Get product types from CRM
//         const productTypes = Array.isArray(crmData.types) ? crmData.types : [];

//         if (mappedForms.length > 0 || Object.values(defaultFormData).some(v => v)) {
//           setHasExistingData(true);
//           setExistingRecordsCount(mappedForms.length);

//           // Create default form with CRM data
//           const defaultFormWithData = buildProductFormInstance();
//           defaultFormWithData.formData = defaultFormData;

//           // Update product forms with default form pre-filled
//           setProductForms([defaultFormWithData, ...mappedForms]);
//           setSelectedProductTypes(productTypes);

//           const dataFound = Object.values(defaultFormData).some(v => v) ? 'project' : 'product';
//           showNotification(
//             'success',
//             `Loaded ${dataFound} data${mappedForms.length > 0 ? ` + ${mappedForms.length} product(s)` : ''} from CRM`
//           );
//         }
//       } else {
//         // No existing data found
//         setHasExistingData(false);
//         setExistingRecordsCount(0);
//         console.log('ℹ️ No existing records found. Ready for new entry.');
//       }
//     } catch (err) {
//       console.error('❌ CRM Load Error:', err);
//       setHasExistingData(false);

//       // Only show error if it's a real error, not just "no data found"
//       if (err.code !== 'INVALID_DATA') {
//         showNotification('error', 'Failed to load CRM data');
//       }
//     } finally {
//       setIsLoadingData(false);
//     }
//   };
//   const fecthUserlist = async () => {
//     setIsLoadingData(true);
//     try {
//       // Check if Zoho CRM API is available
//       if (!window.ZOHO?.CRM?.API?.getRecord) {
//         console.warn('⚠️ Zoho CRM API not available');
//         setIsLoadingData(false);
//         setHasExistingData(false);
//         return;
//       }

//       const response = await window.ZOHO.CRM.API.getAllRecords({
//         Entity: 'users',
//       });

//       console.log(' Users CRM Response:', response);

//       if (response?.users && response.users.length > 0) {
//         const filteredUsers = response.users
//           .filter(user =>
//             user.status === "active" &&
//             user.full_name !== "Admin ID" &&
//             !user.email?.includes("info@wpsindia.co.in")
//           )
//           .map(user => ({
//             id: user.id,
//             name: user.full_name
//           }));

//         setUsers(filteredUsers);
//       } else {
//         console.log('ℹ️ No existing records found. Ready for new entry.');
//       }
//     } catch (err) {
//       console.error('❌ CRM Load Error:', err);
//       setHasExistingData(false);
//     } finally {
//       setIsLoadingData(false);
//     }
//   };
//   useEffect(() => {


//     setTimeout(() => {
//       dealId = window.BOMID;
//       fetchExistingCRMData(dealId);
//       fecthUserlist();
//     }, 1000); // Slight delay to ensure CRM API is ready
//   }, []);

//   // ─── Handle Product Type Selection ──────────────────────────────────────
//   const handleMultiSelectChange = (newSelectedTypes) => {
//     setSelectedProductTypes(newSelectedTypes);

//     setProductForms(currentForms => {
//       // Keep default form (index 0)
//       const defaultForm = currentForms[0];

//       // Map existing forms by product type
//       const existingProductForms = new Map(
//         currentForms
//           .slice(1)
//           .filter(f => f.productType)
//           .map(f => [f.productType, f])
//       );

//       // Create forms for selected types
//       const newProductForms = newSelectedTypes.map(type => {
//         return existingProductForms.get(type) || buildProductFormInstance(type);
//       });

//       return [defaultForm, ...newProductForms];
//     });
//   };

//   // ─── Handle Field Changes ──────────────────────────────────────────────────
//   const handleFieldChange = (formId, fieldName, value) => {
//     setProductForms(prev =>
//       prev.map(form => {
//         if (form.id === formId) {
//           return {
//             ...form,
//             formData: { ...form.formData, [fieldName]: value },
//             isDirty: true
//           };
//         }
//         return form;
//       })
//     );
//   };

//   // ─── Remove Product Form ───────────────────────────────────────────────────
//   const removeProductForm = (formId, productType) => {
//     setProductForms(prev => prev.filter(f => f.id !== formId));
//     setSelectedProductTypes(prev => prev.filter(t => t !== productType));
//   };

//   // ─── Submit Forms ──────────────────────────────────────────────────────────
//   // ─── FIXED Submit Forms ──────────────────────────────────────────────────────

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     // Get forms to submit (exclude default form)
//     const formsToSubmit = productForms.filter(f => !f.isDefault);

//     // Validation
//     const errors = [];
//     formsToSubmit.forEach((form, index) => {
//       if (!form.formData.projectName?.trim()) {
//         errors.push(`Product ${index + 1} (${form.productType}): Project Name is required`);
//       }
//     });

//     if (errors.length > 0) {
//       showNotification('error', errors.join(' | '));
//       return;
//     }

//     if (formsToSubmit.length === 0) {
//       showNotification('error', 'Add at least one product to save');
//       return;
//     }

//     setIsSubmitting(true);
//     let successCount = 0;
//     const failedForms = [];

//     try {
//       // Submit each form individually with proper error handling
//       for (const form of formsToSubmit) {
//         // Create single payload per form (not multiple)
//         const payload = createAPIPayload(
//           form.productType,
//           form.formData,
//           dealId,
//           form.crmRecordId  // If crmRecordId exists, it will be included for update
//         );

//         console.log(`📤 Submitting ${form.productType}:`, payload);

//         try {
//           if (window.ZOHO?.CRM?.API) {
//             // ALWAYS use updateRecord - Zoho handles create or update automatically
//             // If record ID exists, it updates; if not, it creates
//             await window.ZOHO.CRM.API.updateRecord({
//               Entity: 'Sales_Desk',
//               APIData: payload,
//               Trigger: ['workflow']
//             });
//             console.log(`✅ ${form.productType} saved successfully`);
//             successCount++;
//           } else {
//             // Mock mode (for testing without Zoho)
//             console.log('🎭 Mock Mode - Payload would be sent:', payload);
//             successCount++;
//           }
//         } catch (formErr) {
//           console.error(`❌ Error saving ${form.productType}:`, formErr);
//           failedForms.push(form.productType);
//         }
//       }

//       // Show final result
//       if (failedForms.length === 0) {
//         const msg = `✅ Success! Saved ${successCount} product${successCount !== 1 ? 's' : ''}`;
//         showNotification('success', msg);
//       } else {
//         const msg = `⚠️ Partial Success. Saved: ${successCount}. Failed: ${failedForms.join(', ')}`;
//         showNotification('error', msg);
//       }

//     } catch (err) {
//       console.error('❌ Submission Error:', err);
//       showNotification('error', 'Submission failed. Check console for details.');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // ─── Render Form Field ────────────────────────────────────────────────────
//   const renderFormField = (form, field, isReadOnly) => {
//     const value = form.formData[field.name] || '';
//     const fieldId = `${form.id}_${field.name}`;
//     const classes =
//       'w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all';

//     if (field.type === 'select') {
//       return (
//         <select
//           key={fieldId}
//           value={value}
//           onChange={(e) => handleFieldChange(form.id, field.name, e.target.value)}
//           className={classes}
//           disabled={isReadOnly || field.isreadonly}
//         >
//           <option value="">Select {field.label}</option>
//           {field.options?.map(opt => (
//             <option key={opt} value={opt}>
//               {opt}
//             </option>
//           ))}
//         </select>
//       );
//     }

//     if (field.type === "userlookup") {
//       return (
//         <Select
//           options={users.map(user => ({
//             value: user.id,
//             label: user.name
//           }))}
//           value={
//             users
//               .filter(u => u.id === value?.id)
//               .map(u => ({
//                 value: u.id,
//                 label: u.name
//               }))[0] || null
//           }
//           onChange={(selected) => {
//             handleFieldChange(
//               form.id,
//               field.name,
//               {
//                 id: selected?.value,
//                 name: selected?.label
//               }
//             );
//           }}
//           placeholder="Search Salesperson..."
//           isSearchable
//         />
//       );
//     }

//     if (field.type === 'textarea') {
//       return (
//         <textarea
//           key={fieldId}
//           value={value}
//           disabled={isReadOnly || field.isreadonly}
//           placeholder={field.placeholder}
//           onChange={(e) => handleFieldChange(form.id, field.name, e.target.value)}
//           className={`${classes} resize-none`}
//           rows={2}
//         />
//       );
//     }

//     return (
//       <input
//         key={fieldId}
//         type={field.type}
//         value={value}
//         disabled={isReadOnly || field.isreadonly}
//         placeholder={field.placeholder}
//         onChange={(e) => handleFieldChange(form.id, field.name, e.target.value)}
//         className={classes}
//       />
//     );
//   };

//   const canSubmit = productForms.slice(1).length > 0 &&
//     productForms.slice(1).every(f => f.formData.projectName?.trim());

//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 font-sans">
//       <div className="space-y-5 max-w-6xl mx-auto">

//         {/* ─── Loading State ─── */}
//         {isLoadingData && (
//           <div className="flex items-center justify-center p-4 bg-blue-50 text-blue-700 text-xs font-semibold rounded-xl border border-blue-200 animate-pulse">
//             <Loader2 className="w-4 h-4 animate-spin mr-2" />
//             Loading CRM data...
//           </div>
//         )}

//         {/* ─── Notifications ─── */}
//         {notification.message && !isLoadingData && (
//           <div
//             className={`flex items-center gap-3 border rounded-xl p-4 text-sm font-medium transition-all ${notification.type === 'success'
//               ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
//               : notification.type === 'error'
//                 ? 'bg-rose-50 border-rose-200 text-rose-800'
//                 : 'bg-blue-50 border-blue-200 text-blue-800'
//               }`}
//           >
//             {notification.type === 'success' ? (
//               <CheckCircle2 className="w-4 h-4 text-emerald-600" />
//             ) : notification.type === 'error' ? (
//               <AlertCircle className="w-4 h-4 text-rose-600" />
//             ) : (
//               <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
//             )}
//             {notification.message}
//           </div>
//         )}

//         {/* ─── Data Status Info ─── */}
//         {!isLoadingData && (
//           <div
//             className={`p-3 rounded-lg text-xs font-medium border ${hasExistingData
//               ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
//               : 'bg-amber-50 border-amber-200 text-amber-700'
//               }`}
//           >
//             {hasExistingData
//               ? `✅ Existing data found (${existingRecordsCount} product${existingRecordsCount !== 1 ? 's' : ''}). Edit or add new products.`
//               : '📝 No existing data. Create a new quotation.'}
//           </div>
//         )}

//         <form onSubmit={handleSubmit} className="space-y-6">

//           {/* ═══════════════════════════════════════════════════════════════ */}
//           {/* DEFAULT FORM */}
//           {/* ═══════════════════════════════════════════════════════════════ */}
//           {/* {productForms[0]?.isDefault && (
//             <div className="relative border-2 border-slate-200 bg-white rounded-2xl p-6 shadow-sm">
//               <div className="absolute -top-3 left-4 px-2.5 py-0.5 bg-amber-600 text-white text-[10px] font-bold rounded-md">
//                 ✨ PROJECT DETAILS
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 pt-4">
//                 {FORM_FIELDS.map(field => (
//                   <div key={field.name} className="flex flex-col">
//                     <label className="text-xs font-semibold text-slate-600 mb-1.5">
//                       {field.label}
//                     </label>
//                     {renderFormField(productForms[0], field)}
//                   </div>
//                 ))}

                
//               </div>
//             </div>
//           )} */}

//           {/* Product Type Selector */}
//           <div className="flex flex-col">
//             <label className="text-xs font-semibold text-slate-600 mb-1.5">
//               Product Types
//             </label>
//             <MultiSelectDropdown
//               selected={selectedProductTypes}
//               onChange={handleMultiSelectChange}
//               availableTypes={PRODUCT_TYPES}
//             />
//           </div>

//           {/* ═══════════════════════════════════════════════════════════════ */}
//           {/* PRODUCT-SPECIFIC FORMS */}
//           {/* ═══════════════════════════════════════════════════════════════ */}
//           {productForms.slice(1).map((form, index) => (
//             <div
//               key={form.id}
//               className="relative border-2 border-slate-200 bg-white rounded-2xl p-6 shadow-sm hover:border-blue-300 transition-all"
//             >
//               {/* Card Header */}
//               <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
//                 <div className="absolute -top-3 left-4 px-2.5 py-0.5 bg-slate-800 text-white text-[10px] font-bold rounded-md">
//                   📋 {form.productType}
//                 </div>

//                 <div className="flex items-center gap-2 pt-2">
//                   <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">
//                     Form #{index + 1}
//                   </span>
//                   {form.isExisting && (
//                     <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-0.5 border border-emerald-200 rounded-md">
//                       ✓ CRM Synced
//                     </span>
//                   )}
//                 </div>

//                 {/* Remove Button */}
//                 <button
//                   type="button"
//                   onClick={() => removeProductForm(form.id, form.productType)}
//                   className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
//                 >
//                   <Trash2 className="w-3.5 h-3.5" />
//                 </button>
//               </div>

//               {/* Form Fields */}
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
//                 {FORM_FIELDS.map(field => (
//                   <div key={field.name} className="flex flex-col">
//                     <label className="text-xs font-semibold text-slate-600 mb-1.5 flex items-center justify-between">
//                       <span>
//                         {field.label} {field.required && <span className="text-rose-500">*</span>}
//                       </span>
//                       <span className="text-[9px] text-slate-400 font-mono">
//                         {createFieldName(form.productType, field.name)}
//                       </span>
//                     </label>
//                     {renderFormField(form, field, field.isreadonly)}
//                   </div>
//                 ))}
//               </div>
//             </div>
//           ))}

//           {/* ═══════════════════════════════════════════════════════════════ */}
//           {/* SUBMIT SECTION */}
//           {/* ═══════════════════════════════════════════════════════════════ */}
//           {selectedProductTypes.length > 0 && (
//             <div className="flex justify-end gap-3 p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
//               {/* <button
//                 type="button"
//                 onClick={() => {
//                   setProductForms([buildProductFormInstance()]);
//                   setSelectedProductTypes([]);
//                 }}
//                 className="px-4 py-2.5 rounded-lg text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 transition-all"
//               >
//                 Reset Form
//               </button> */}

//               <button
//                 type="submit"
//                 disabled={!canSubmit || isSubmitting}
//                 className={`px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${!canSubmit || isSubmitting
//                   ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
//                   : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md active:scale-95'
//                   }`}
//               >
//                 {isSubmitting ? (
//                   <>
//                     <Loader2 className="w-4 h-4 animate-spin" />
//                     Saving...
//                   </>
//                 ) : (
//                   <>
//                     <CheckCircle2 className="w-4 h-4" />
//                     Save & Sync to CRM
//                   </>
//                 )}
//               </button>
//             </div>
//           )}
//         </form>
//       </div>
//     </div>
//   );
// }
