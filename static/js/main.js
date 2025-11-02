document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements - Desktop
    const fileInput = document.getElementById('file-input');
    const selectFilesBtn = document.getElementById('select-files-btn');
    const dropArea = document.getElementById('drop-area');
    const uploadProgress = document.getElementById('upload-progress');
    const progressBar = document.getElementById('progress-bar');
    const progressPercent = document.getElementById('progress-percent');
    const fileList = document.getElementById('file-list');
    const sharedFilesContainer = document.getElementById('shared-files-container');
    const packetsContainer = document.getElementById('packets-container');
    const refreshFilesBtn = document.getElementById('refresh-files-btn');
    const clearSharedBtn = document.getElementById('clear-shared-btn');
    const clearAllPacketsBtn = document.getElementById('clear-all-packets-btn');
    
    // Upload type elements - Desktop
    const sharedUploadBtn = document.getElementById('shared-upload-btn');
    const packetUploadBtn = document.getElementById('packet-upload-btn');
    const packetNameSection = document.getElementById('packet-name-section');
    const packetNameInput = document.getElementById('packet-name-input');
    const createPacketBtn = document.getElementById('create-packet-btn');
    const selectPacketBtn = document.getElementById('select-packet-btn');
    const currentPacketInfo = document.getElementById('current-packet-info');
    const currentPacketName = document.getElementById('current-packet-name');
    const changePacketBtn = document.getElementById('change-packet-btn');
    
    // DOM Elements - Mobile
    const fileInputMobile = document.getElementById('file-input-mobile');
    const selectFilesBtnMobile = document.getElementById('select-files-btn-mobile');
    const dropAreaMobile = document.getElementById('drop-area-mobile');
    const uploadProgressMobile = document.getElementById('upload-progress-mobile');
    const progressBarMobile = document.getElementById('progress-bar-mobile');
    const progressPercentMobile = document.getElementById('progress-percent-mobile');
    const fileListMobile = document.getElementById('file-list-mobile');
    const sharedFilesContainerMobile = document.getElementById('shared-files-container-mobile');
    const packetsContainerMobile = document.getElementById('packets-container-mobile');
    const refreshFilesBtnMobile = document.getElementById('refresh-files-btn-mobile');
    const clearSharedBtnMobile = document.getElementById('clear-shared-btn-mobile');
    const clearAllPacketsBtnMobile = document.getElementById('clear-all-packets-btn-mobile');
    
    // Upload type elements - Mobile
    const sharedUploadBtnMobile = document.getElementById('shared-upload-btn-mobile');
    const packetUploadBtnMobile = document.getElementById('packet-upload-btn-mobile');
    const packetNameSectionMobile = document.getElementById('packet-name-section-mobile');
    const packetNameInputMobile = document.getElementById('packet-name-input-mobile');
    const createPacketBtnMobile = document.getElementById('create-packet-btn-mobile');
    const selectPacketBtnMobile = document.getElementById('select-packet-btn-mobile');
    const currentPacketInfoMobile = document.getElementById('current-packet-info-mobile');
    const currentPacketNameMobile = document.getElementById('current-packet-name-mobile');
    const changePacketBtnMobile = document.getElementById('change-packet-btn-mobile');
    
    // Download loading modal elements
    const downloadLoadingModal = document.getElementById('download-loading-modal');
    const downloadStatus = document.getElementById('download-status');
    const downloadDetails = document.getElementById('download-details');
    const cancelDownloadBtn = document.getElementById('cancel-download-btn');
    
    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    
    // Modal elements
    const packetModal = document.getElementById('packet-modal');
    const packetList = document.getElementById('packet-list');
    const cancelPacketBtn = document.getElementById('cancel-packet-btn');
    const confirmPacketBtn = document.getElementById('confirm-packet-btn');
    
    // Delete confirmation modal
    const deleteModal = document.getElementById('delete-modal');
    const deleteTitle = document.getElementById('delete-title');
    const deleteMessage = document.getElementById('delete-message');
    const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    
    // Alert elements
    const alertToast = document.getElementById('alert-toast');
    const alertIcon = document.getElementById('alert-icon');
    const alertMessage = document.getElementById('alert-message');
    const closeAlertBtn = document.getElementById('close-alert-btn');
    
    // Navigation - Mobile
    const navBtns = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.mobile-tab');
    
    // Current state
    let selectedFiles = [];
    let currentUploadType = 'shared'; // 'shared' or 'packet'
    let currentPacket = null;
    let activePackets = {};
    let pendingDeleteAction = null;
    let currentDownloadAbortController = null;
    let downloadProgressInterval = null;
    let downloadStatusMessages = [
        "Initializing download process...",
        "Collecting files from storage...",
        "Compressing files into package...",
        "Optimizing file structure...",
        "Finalizing download preparation...",
        "Almost ready! Preparing final touches..."
    ];
    let downloadDetailMessages = [
        "Please wait while we prepare your files",
        "Organizing your files for download",
        "Creating the perfect package for you",
        "This might take a moment for large files",
        "We're almost there, just a bit longer",
        "Finalizing your download package"
    ];
    
    // Initialize app
    initApp();
    
    function initApp() {
        // Initialize theme
        initTheme();
        
        // Setup event listeners
        setupEventListeners();
        
        // Load initial data
        loadSharedFiles();
        loadPackets();
        
        // Setup mobile navigation (only for mobile)
        if (window.innerWidth <= 768) {
            setupMobileNavigation();
        }
        
        updateLastUpdated();
        
        // Check connection periodically
        setInterval(checkConnection, 30000);
        checkConnection();
    }
    
    function initTheme() {
        // Check for saved theme preference or use system preference
        const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        
        // Apply the theme
        if (savedTheme === 'dark') {
            document.documentElement.classList.add('dark');
            themeIcon.className = 'fas fa-sun';
        } else {
            document.documentElement.classList.remove('dark');
            themeIcon.className = 'fas fa-moon';
        }
    }
    
    function setupEventListeners() {
        // Theme toggle
        themeToggle.addEventListener('click', toggleTheme);
        
        // Desktop event listeners
        setupDesktopEventListeners();
        
        // Mobile event listeners
        setupMobileEventListeners();
        
        // Common modal events
        cancelPacketBtn.addEventListener('click', () => packetModal.classList.add('hidden'));
        confirmPacketBtn.addEventListener('click', selectPacketFromModal);
        
        // Delete modal events
        cancelDeleteBtn.addEventListener('click', () => deleteModal.classList.add('hidden'));
        confirmDeleteBtn.addEventListener('click', executeDeleteAction);
        
        // Download loading modal events
        cancelDownloadBtn.addEventListener('click', cancelCurrentDownload);
        
        // Alert events
        closeAlertBtn.addEventListener('click', hideAlert);
    }
    
    function toggleTheme() {
        if (document.documentElement.classList.contains('dark')) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
            themeIcon.className = 'fas fa-moon';
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
            themeIcon.className = 'fas fa-sun';
        }
    }
    
    function setupDesktopEventListeners() {
        // File selection
        selectFilesBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', handleFileSelect);
        
        // Drag and drop
        dropArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropArea.classList.add('border-blue-400', 'bg-blue-50', 'dark:bg-blue-900/30');
        });
        
        dropArea.addEventListener('dragleave', () => {
            dropArea.classList.remove('border-blue-400', 'bg-blue-50', 'dark:bg-blue-900/30');
        });
        
        dropArea.addEventListener('drop', (e) => {
            e.preventDefault();
            dropArea.classList.remove('border-blue-400', 'bg-blue-50', 'dark:bg-blue-900/30');
            
            if (e.dataTransfer.files.length) {
                handleFiles(e.dataTransfer.files);
            }
        });
        
        // Upload type selection
        sharedUploadBtn.addEventListener('click', () => setUploadType('shared'));
        packetUploadBtn.addEventListener('click', () => setUploadType('packet'));
        
        // Packet management
        createPacketBtn.addEventListener('click', createPacket);
        selectPacketBtn.addEventListener('click', showPacketModal);
        changePacketBtn.addEventListener('click', showPacketModal);
        
        // File management
        refreshFilesBtn.addEventListener('click', loadSharedFiles);
        clearSharedBtn.addEventListener('click', () => showDeleteConfirmation(
            'Clear Shared Files',
            'Are you sure you want to clear all shared files? This action cannot be undone.',
            clearSharedFiles
        ));
        clearAllPacketsBtn.addEventListener('click', () => showDeleteConfirmation(
            'Clear All Packets',
            'Are you sure you want to clear ALL packets? This will delete all packets and their files. This action cannot be undone.',
            clearAllPackets
        ));
    }
    
    function setupMobileEventListeners() {
        // File selection
        selectFilesBtnMobile.addEventListener('click', () => fileInputMobile.click());
        fileInputMobile.addEventListener('change', handleFileSelectMobile);
        
        // Drag and drop
        dropAreaMobile.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropAreaMobile.classList.add('border-blue-400', 'bg-blue-50', 'dark:bg-blue-900/30');
        });
        
        dropAreaMobile.addEventListener('dragleave', () => {
            dropAreaMobile.classList.remove('border-blue-400', 'bg-blue-50', 'dark:bg-blue-900/30');
        });
        
        dropAreaMobile.addEventListener('drop', (e) => {
            e.preventDefault();
            dropAreaMobile.classList.remove('border-blue-400', 'bg-blue-50', 'dark:bg-blue-900/30');
            
            if (e.dataTransfer.files.length) {
                handleFilesMobile(e.dataTransfer.files);
            }
        });
        
        // Upload type selection
        sharedUploadBtnMobile.addEventListener('click', () => setUploadTypeMobile('shared'));
        packetUploadBtnMobile.addEventListener('click', () => setUploadTypeMobile('packet'));
        
        // Packet management
        createPacketBtnMobile.addEventListener('click', createPacketMobile);
        selectPacketBtnMobile.addEventListener('click', showPacketModal);
        changePacketBtnMobile.addEventListener('click', showPacketModal);
        
        // File management
        refreshFilesBtnMobile.addEventListener('click', loadSharedFiles);
        clearSharedBtnMobile.addEventListener('click', () => showDeleteConfirmation(
            'Clear Shared Files',
            'Are you sure you want to clear all shared files? This action cannot be undone.',
            clearSharedFiles
        ));
        clearAllPacketsBtnMobile.addEventListener('click', () => showDeleteConfirmation(
            'Clear All Packets',
            'Are you sure you want to clear ALL packets? This will delete all packets and their files. This action cannot be undone.',
            clearAllPackets
        ));
    }
    
    function setupMobileNavigation() {
        navBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.getAttribute('data-tab');
                
                // Update active tab
                tabContents.forEach(tab => tab.classList.remove('active'));
                document.getElementById(tabId).classList.add('active');
                
                // Update active nav button
                navBtns.forEach(navBtn => {
                    navBtn.classList.remove('text-blue-600', 'dark:text-blue-400', 'bg-blue-50', 'dark:bg-blue-900/20');
                    navBtn.classList.add('text-gray-600', 'dark:text-gray-400');
                });
                btn.classList.add('text-blue-600', 'dark:text-blue-400', 'bg-blue-50', 'dark:bg-blue-900/20');
                btn.classList.remove('text-gray-600', 'dark:text-gray-400');
                
                // Load content for tab
                if (tabId === 'files-tab') {
                    loadSharedFiles();
                } else if (tabId === 'packets-tab') {
                    loadPackets();
                }
            });
        });
    }
    
    function setUploadType(type) {
        currentUploadType = type;
        
        if (type === 'shared') {
            sharedUploadBtn.classList.remove('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
            sharedUploadBtn.classList.add('bg-blue-500', 'text-white');
            packetUploadBtn.classList.remove('bg-blue-500', 'text-white');
            packetUploadBtn.classList.add('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
            packetNameSection.classList.add('hidden');
            currentPacketInfo.classList.add('hidden');
            currentPacket = null;
        } else {
            sharedUploadBtn.classList.remove('bg-blue-500', 'text-white');
            sharedUploadBtn.classList.add('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
            packetUploadBtn.classList.remove('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
            packetUploadBtn.classList.add('bg-blue-500', 'text-white');
            packetNameSection.classList.remove('hidden');
        }
    }
    
    function setUploadTypeMobile(type) {
        currentUploadType = type;
        
        if (type === 'shared') {
            sharedUploadBtnMobile.classList.remove('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
            sharedUploadBtnMobile.classList.add('bg-blue-500', 'text-white');
            packetUploadBtnMobile.classList.remove('bg-blue-500', 'text-white');
            packetUploadBtnMobile.classList.add('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
            packetNameSectionMobile.classList.add('hidden');
            currentPacketInfoMobile.classList.add('hidden');
            currentPacket = null;
        } else {
            sharedUploadBtnMobile.classList.remove('bg-blue-500', 'text-white');
            sharedUploadBtnMobile.classList.add('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
            packetUploadBtnMobile.classList.remove('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
            packetUploadBtnMobile.classList.add('bg-blue-500', 'text-white');
            packetNameSectionMobile.classList.remove('hidden');
        }
    }
    
    function handleFileSelect(e) {
        if (e.target.files.length) {
            handleFiles(e.target.files);
        }
    }
    
    function handleFileSelectMobile(e) {
        if (e.target.files.length) {
            handleFilesMobile(e.target.files);
        }
    }
    
    function handleFiles(files) {
        if (currentUploadType === 'packet' && !currentPacket) {
            showAlert('Please select or create a packet first', 'warning');
            return;
        }
        
        selectedFiles = Array.from(files);
        displaySelectedFiles();
        uploadProgress.classList.remove('hidden');
        
        // Upload files one by one
        uploadFilesSequentially(0);
    }
    
    function handleFilesMobile(files) {
        if (currentUploadType === 'packet' && !currentPacket) {
            showAlert('Please select or create a packet first', 'warning');
            return;
        }
        
        selectedFiles = Array.from(files);
        displaySelectedFilesMobile();
        uploadProgressMobile.classList.remove('hidden');
        
        // Upload files one by one
        uploadFilesSequentiallyMobile(0);
    }
    
    function displaySelectedFiles() {
        fileList.innerHTML = '';
        
        selectedFiles.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg';
            fileItem.innerHTML = `
                <div class="flex items-center">
                    <i class="fas fa-file text-blue-500 mr-3"></i>
                    <span class="truncate flex-1 dark:text-gray-300">${file.name}</span>
                </div>
                <div class="file-status text-sm text-gray-500 dark:text-gray-400" id="status-${index}">Pending</div>
            `;
            fileList.appendChild(fileItem);
        });
    }
    
    function displaySelectedFilesMobile() {
        fileListMobile.innerHTML = '';
        
        selectedFiles.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg';
            fileItem.innerHTML = `
                <div class="flex items-center">
                    <i class="fas fa-file text-blue-500 mr-3"></i>
                    <span class="truncate flex-1 dark:text-gray-300">${file.name}</span>
                </div>
                <div class="file-status text-sm text-gray-500 dark:text-gray-400" id="status-mobile-${index}">Pending</div>
            `;
            fileListMobile.appendChild(fileItem);
        });
    }
    
    function uploadFilesSequentially(index) {
        if (index >= selectedFiles.length) {
            // All files uploaded
            setTimeout(() => {
                uploadProgress.classList.add('hidden');
                progressBar.style.width = '0%';
                progressPercent.textContent = '0%';
                selectedFiles = [];
                fileList.innerHTML = '';
                
                showAlert('All files uploaded successfully', 'success');
                
                // Refresh appropriate content
                if (currentUploadType === 'shared') {
                    loadSharedFiles();
                } else {
                    loadPackets();
                }
            }, 1000);
            return;
        }
        
        const file = selectedFiles[index];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_type', currentUploadType);
        
        if (currentUploadType === 'packet') {
            formData.append('packet_name', currentPacket);
        }
        
        const xhr = new XMLHttpRequest();
        
        // Update progress
        xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
                const percentComplete = (e.loaded / e.total) * 100;
                progressBar.style.width = percentComplete + '%';
                progressPercent.textContent = Math.round(percentComplete) + '%';
            }
        });
        
        xhr.addEventListener('load', () => {
            if (xhr.status === 200) {
                document.getElementById(`status-${index}`).textContent = 'Uploaded';
                document.getElementById(`status-${index}`).classList.remove('text-gray-500', 'dark:text-gray-400');
                document.getElementById(`status-${index}`).classList.add('text-green-500');
                
                // Upload next file
                uploadFilesSequentially(index + 1);
            } else {
                document.getElementById(`status-${index}`).textContent = 'Failed';
                document.getElementById(`status-${index}`).classList.remove('text-gray-500', 'dark:text-gray-400');
                document.getElementById(`status-${index}`).classList.add('text-red-500');
                
                showAlert(`Failed to upload "${file.name}"`, 'error');
                
                // Continue with next file even if one fails
                uploadFilesSequentially(index + 1);
            }
        });
        
        xhr.addEventListener('error', () => {
            document.getElementById(`status-${index}`).textContent = 'Failed';
            document.getElementById(`status-${index}`).classList.remove('text-gray-500', 'dark:text-gray-400');
            document.getElementById(`status-${index}`).classList.add('text-red-500');
            
            showAlert(`Failed to upload "${file.name}"`, 'error');
            
            // Continue with next file even if one fails
            uploadFilesSequentially(index + 1);
        });
        
        xhr.open('POST', '/upload');
        xhr.send(formData);
        
        document.getElementById(`status-${index}`).textContent = 'Uploading...';
    }
    
    function uploadFilesSequentiallyMobile(index) {
        if (index >= selectedFiles.length) {
            // All files uploaded
            setTimeout(() => {
                uploadProgressMobile.classList.add('hidden');
                progressBarMobile.style.width = '0%';
                progressPercentMobile.textContent = '0%';
                selectedFiles = [];
                fileListMobile.innerHTML = '';
                
                showAlert('All files uploaded successfully', 'success');
                
                // Refresh appropriate content
                if (currentUploadType === 'shared') {
                    loadSharedFiles();
                } else {
                    loadPackets();
                }
            }, 1000);
            return;
        }
        
        const file = selectedFiles[index];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_type', currentUploadType);
        
        if (currentUploadType === 'packet') {
            formData.append('packet_name', currentPacket);
        }
        
        const xhr = new XMLHttpRequest();
        
        // Update progress
        xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
                const percentComplete = (e.loaded / e.total) * 100;
                progressBarMobile.style.width = percentComplete + '%';
                progressPercentMobile.textContent = Math.round(percentComplete) + '%';
            }
        });
        
        xhr.addEventListener('load', () => {
            if (xhr.status === 200) {
                document.getElementById(`status-mobile-${index}`).textContent = 'Uploaded';
                document.getElementById(`status-mobile-${index}`).classList.remove('text-gray-500', 'dark:text-gray-400');
                document.getElementById(`status-mobile-${index}`).classList.add('text-green-500');
                
                // Upload next file
                uploadFilesSequentiallyMobile(index + 1);
            } else {
                document.getElementById(`status-mobile-${index}`).textContent = 'Failed';
                document.getElementById(`status-mobile-${index}`).classList.remove('text-gray-500', 'dark:text-gray-400');
                document.getElementById(`status-mobile-${index}`).classList.add('text-red-500');
                
                showAlert(`Failed to upload "${file.name}"`, 'error');
                
                // Continue with next file even if one fails
                uploadFilesSequentiallyMobile(index + 1);
            }
        });
        
        xhr.addEventListener('error', () => {
            document.getElementById(`status-mobile-${index}`).textContent = 'Failed';
            document.getElementById(`status-mobile-${index}`).classList.remove('text-gray-500', 'dark:text-gray-400');
            document.getElementById(`status-mobile-${index}`).classList.add('text-red-500');
            
            showAlert(`Failed to upload "${file.name}"`, 'error');
            
            // Continue with next file even if one fails
            uploadFilesSequentiallyMobile(index + 1);
        });
        
        xhr.open('POST', '/upload');
        xhr.send(formData);
        
        document.getElementById(`status-mobile-${index}`).textContent = 'Uploading...';
    }
    
    function createPacket() {
        const packetName = packetNameInput.value.trim();
        
        if (!packetName) {
            showAlert('Please enter a packet name', 'warning');
            return;
        }
        
        fetch('/create_packet', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name: packetName })
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                showAlert(data.error, 'error');
                return;
            }
            
            currentPacket = packetName;
            currentPacketName.textContent = packetName;
            currentPacketInfo.classList.remove('hidden');
            packetNameInput.value = '';
            
            showAlert(`Packet "${packetName}" created successfully`, 'success');
            loadPackets();
        })
        .catch(error => {
            console.error('Error creating packet:', error);
            showAlert('Failed to create packet', 'error');
        });
    }
    
    function createPacketMobile() {
        const packetName = packetNameInputMobile.value.trim();
        
        if (!packetName) {
            showAlert('Please enter a packet name', 'warning');
            return;
        }
        
        fetch('/create_packet', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name: packetName })
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                showAlert(data.error, 'error');
                return;
            }
            
            currentPacket = packetName;
            currentPacketNameMobile.textContent = packetName;
            currentPacketInfoMobile.classList.remove('hidden');
            packetNameInputMobile.value = '';
            
            showAlert(`Packet "${packetName}" created successfully`, 'success');
            loadPackets();
        })
        .catch(error => {
            console.error('Error creating packet:', error);
            showAlert('Failed to create packet', 'error');
        });
    }
    
    function showPacketModal() {
        fetch('/packets')
            .then(response => response.json())
            .then(data => {
                packetList.innerHTML = '';
                
                if (Object.keys(data.packets).length === 0) {
                    packetList.innerHTML = '<p class="text-center text-gray-500 dark:text-gray-400 py-4">No packets available</p>';
                } else {
                    Object.keys(data.packets).forEach(packetName => {
                        const packet = data.packets[packetName];
                        const packetElement = document.createElement('div');
                        packetElement.className = 'flex items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors';
                        packetElement.innerHTML = `
                            <input type="radio" name="packet-select" value="${packetName}" class="mr-3 h-4 w-4 text-blue-600">
                            <div class="flex-1">
                                <div class="font-medium dark:text-gray-300">${packetName}</div>
                                <div class="text-sm text-gray-500 dark:text-gray-400">${packet.file_count} files • ${formatFileSize(packet.total_size)}</div>
                            </div>
                        `;
                        packetList.appendChild(packetElement);
                    });
                }
                
                packetModal.classList.remove('hidden');
            })
            .catch(error => {
                console.error('Error loading packets:', error);
                showAlert('Failed to load packets', 'error');
            });
    }
    
    function selectPacketFromModal() {
        const selected = document.querySelector('input[name="packet-select"]:checked');
        
        if (!selected) {
            showAlert('Please select a packet', 'warning');
            return;
        }
        
        currentPacket = selected.value;
        currentPacketName.textContent = currentPacket;
        currentPacketNameMobile.textContent = currentPacket;
        currentPacketInfo.classList.remove('hidden');
        currentPacketInfoMobile.classList.remove('hidden');
        packetModal.classList.add('hidden');
        
        showAlert(`Selected packet: ${currentPacket}`, 'success');
    }
    
    function loadSharedFiles() {
        fetch('/files')
            .then(response => response.json())
            .then(data => {
                displaySharedFiles(data.files);
                displaySharedFilesMobile(data.files);
            })
            .catch(error => {
                console.error('Error loading files:', error);
                showAlert('Failed to load files', 'error');
            });
    }
    
    function displaySharedFiles(files) {
        sharedFilesContainer.innerHTML = '';
        
        if (files.length === 0) {
            sharedFilesContainer.innerHTML = `
                <div class="text-center py-8 text-gray-400 dark:text-gray-500">
                    <i class="fas fa-folder-open text-4xl mb-3"></i>
                    <p class="text-gray-500 dark:text-gray-400">No shared files yet</p>
                    <p class="text-sm text-gray-400 dark:text-gray-500 mt-1">Upload files to see them here</p>
                </div>
            `;
            return;
        }
        
        files.forEach(file => {
            const fileElement = document.createElement('div');
            fileElement.className = 'flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors';
            
            const fileSize = formatFileSize(file.size);
            const uploadDate = new Date(file.uploaded_at * 1000).toLocaleDateString();
            
            fileElement.innerHTML = `
                <div class="flex items-center flex-1">
                    <i class="fas fa-file text-blue-500 mr-3 text-xl"></i>
                    <div class="flex-1">
                        <div class="font-medium truncate dark:text-gray-300">${file.name}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">${fileSize} • ${uploadDate}</div>
                    </div>
                </div>
                <button class="download-file-btn bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition-all shadow-md hover:shadow-lg ml-2" data-file-id="${file.id}" data-file-type="shared">
                    <i class="fas fa-download"></i>
                </button>
            `;
            
            sharedFilesContainer.appendChild(fileElement);
        });
        
        // Add event listeners to download buttons
        document.querySelectorAll('.download-file-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const fileId = e.target.closest('button').getAttribute('data-file-id');
                const fileType = e.target.closest('button').getAttribute('data-file-type');
                downloadFile(fileType, fileId);
            });
        });
    }
    
    function displaySharedFilesMobile(files) {
        sharedFilesContainerMobile.innerHTML = '';
        
        if (files.length === 0) {
            sharedFilesContainerMobile.innerHTML = `
                <div class="text-center py-8 text-gray-400 dark:text-gray-500">
                    <i class="fas fa-folder-open text-3xl mb-2"></i>
                    <p class="dark:text-gray-400">No shared files yet</p>
                </div>
            `;
            return;
        }
        
        files.forEach(file => {
            const fileElement = document.createElement('div');
            fileElement.className = 'flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg';
            
            const fileSize = formatFileSize(file.size);
            const uploadDate = new Date(file.uploaded_at * 1000).toLocaleDateString();
            
            fileElement.innerHTML = `
                <div class="flex items-center flex-1">
                    <i class="fas fa-file text-blue-500 mr-3"></i>
                    <div class="flex-1">
                        <div class="font-medium text-sm truncate dark:text-gray-300">${file.name}</div>
                        <div class="text-xs text-gray-500 dark:text-gray-400">${fileSize} • ${uploadDate}</div>
                    </div>
                </div>
                <button class="download-file-btn-mobile bg-blue-500 text-white p-2 rounded-lg transition-all active:scale-95 ml-2" data-file-id="${file.id}" data-file-type="shared">
                    <i class="fas fa-download"></i>
                </button>
            `;
            
            sharedFilesContainerMobile.appendChild(fileElement);
        });
        
        // Add event listeners to download buttons
        document.querySelectorAll('.download-file-btn-mobile').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const fileId = e.target.closest('button').getAttribute('data-file-id');
                const fileType = e.target.closest('button').getAttribute('data-file-type');
                downloadFile(fileType, fileId);
            });
        });
    }
    
    function loadPackets() {
        fetch('/packets')
            .then(response => response.json())
            .then(data => {
                activePackets = data.packets;
                displayPackets(data.packets);
                displayPacketsMobile(data.packets);
            })
            .catch(error => {
                console.error('Error loading packets:', error);
                showAlert('Failed to load packets', 'error');
            });
    }
    
    function displayPackets(packets) {
        packetsContainer.innerHTML = '';
        
        if (Object.keys(packets).length === 0) {
            packetsContainer.innerHTML = `
                <div class="text-center py-8 text-gray-400 dark:text-gray-500">
                    <i class="fas fa-boxes text-4xl mb-3"></i>
                    <p class="text-gray-500 dark:text-gray-400">No packets created yet</p>
                    <p class="text-sm text-gray-400 dark:text-gray-500 mt-1">Create a packet to organize your files</p>
                </div>
            `;
            return;
        }
        
        Object.keys(packets).forEach(packetName => {
            const packet = packets[packetName];
            const packetElement = document.createElement('div');
            packetElement.className = 'bg-gray-50 dark:bg-gray-700 rounded-lg p-4 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors';
            
            const createdDate = new Date(packet.created_at * 1000).toLocaleDateString();
            const totalSize = formatFileSize(packet.total_size);
            
            packetElement.innerHTML = `
                <div class="flex justify-between items-start mb-3">
                    <div class="flex-1">
                        <h3 class="font-semibold text-gray-800 dark:text-gray-200 text-lg">${packetName}</h3>
                        <p class="text-sm text-gray-600 dark:text-gray-400">${packet.file_count} files • ${totalSize}</p>
                        <p class="text-xs text-gray-500 dark:text-gray-500 mt-1">Created: ${createdDate}</p>
                    </div>
                    <div class="flex space-x-2">
                        <button class="download-packet-btn bg-green-500 hover:bg-green-600 text-white p-2 rounded-lg transition-all shadow-md hover:shadow-lg" data-packet="${packetName}" title="Download Packet">
                            <i class="fas fa-download"></i>
                        </button>
                        <button class="clear-packet-btn bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-all shadow-md hover:shadow-lg" data-packet="${packetName}" title="Delete Packet">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
            
            packetsContainer.appendChild(packetElement);
        });
        
        // Add event listeners to download buttons
        document.querySelectorAll('.download-packet-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const packetName = e.target.closest('button').getAttribute('data-packet');
                downloadPacket(packetName);
            });
        });
        
        // Add event listeners to clear buttons
        document.querySelectorAll('.clear-packet-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const packetName = e.target.closest('button').getAttribute('data-packet');
                showDeleteConfirmation(
                    'Delete Packet',
                    `Are you sure you want to delete the packet "${packetName}"? This will delete all files in the packet. This action cannot be undone.`,
                    () => clearPacket(packetName)
                );
            });
        });
    }
    
    function displayPacketsMobile(packets) {
        packetsContainerMobile.innerHTML = '';
        
        if (Object.keys(packets).length === 0) {
            packetsContainerMobile.innerHTML = `
                <div class="text-center py-8 text-gray-400 dark:text-gray-500">
                    <i class="fas fa-boxes text-3xl mb-2"></i>
                    <p class="dark:text-gray-400">No packets created yet</p>
                </div>
            `;
            return;
        }
        
        Object.keys(packets).forEach(packetName => {
            const packet = packets[packetName];
            const packetElement = document.createElement('div');
            packetElement.className = 'bg-gray-50 dark:bg-gray-700 rounded-lg p-4';
            
            const createdDate = new Date(packet.created_at * 1000).toLocaleDateString();
            const totalSize = formatFileSize(packet.total_size);
            
            packetElement.innerHTML = `
                <div class="flex justify-between items-start mb-3">
                    <div class="flex-1">
                        <h3 class="font-semibold text-gray-800 dark:text-gray-200">${packetName}</h3>
                        <p class="text-sm text-gray-600 dark:text-gray-400">${packet.file_count} files • ${totalSize}</p>
                        <p class="text-xs text-gray-500 dark:text-gray-500">Created: ${createdDate}</p>
                    </div>
                    <div class="flex space-x-2">
                        <button class="download-packet-btn-mobile bg-green-500 text-white p-2 rounded-lg transition-all active:scale-95" data-packet="${packetName}">
                            <i class="fas fa-download"></i>
                        </button>
                        <button class="clear-packet-btn-mobile bg-red-500 text-white p-2 rounded-lg transition-all active:scale-95" data-packet="${packetName}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
            
            packetsContainerMobile.appendChild(packetElement);
        });
        
        // Add event listeners to download buttons
        document.querySelectorAll('.download-packet-btn-mobile').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const packetName = e.target.closest('button').getAttribute('data-packet');
                downloadPacket(packetName);
            });
        });
        
        // Add event listeners to clear buttons
        document.querySelectorAll('.clear-packet-btn-mobile').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const packetName = e.target.closest('button').getAttribute('data-packet');
                showDeleteConfirmation(
                    'Delete Packet',
                    `Are you sure you want to delete the packet "${packetName}"? This will delete all files in the packet. This action cannot be undone.`,
                    () => clearPacket(packetName)
                );
            });
        });
    }
    
    function downloadFile(fileType, fileId) {
        // For single files, we can use direct download without loading screen
        // as they are usually small and quick to download
        window.open(`/download/${fileType}/${fileId}`, '_blank');
    }
    
    function downloadPacket(packetName) {
        // Show loading modal for packet downloads
        showDownloadLoading(packetName);
        
        // Create abort controller for the download
        currentDownloadAbortController = new AbortController();
        
        // Start the download process
        startPacketDownload(packetName);
    }
    
    function showDownloadLoading(packetName) {
        // Reset messages
        downloadStatus.textContent = downloadStatusMessages[0];
        downloadDetails.textContent = downloadDetailMessages[0];
        
        // Show the modal
        downloadLoadingModal.classList.remove('hidden');
        
        // Start cycling through messages
        let statusIndex = 0;
        let detailsIndex = 0;
        
        downloadProgressInterval = setInterval(() => {
            statusIndex = (statusIndex + 1) % downloadStatusMessages.length;
            detailsIndex = (detailsIndex + 1) % downloadDetailMessages.length;
            
            downloadStatus.textContent = downloadStatusMessages[statusIndex];
            downloadDetails.textContent = downloadDetailMessages[detailsIndex];
        }, 3000);
    }
    
    function startPacketDownload(packetName) {
        fetch(`/download_packet/${packetName}`, {
            signal: currentDownloadAbortController.signal
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.blob();
        })
        .then(blob => {
            // Download complete
            hideDownloadLoading();
            
            // Create download link
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = `${packetName}.zip`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            showAlert(`Packet "${packetName}" downloaded successfully`, 'success');
        })
        .catch(error => {
            if (error.name === 'AbortError') {
                showAlert('Download cancelled', 'warning');
            } else {
                console.error('Download error:', error);
                showAlert(`Failed to download packet: ${error.message}`, 'error');
            }
            hideDownloadLoading();
        });
    }
    
    function hideDownloadLoading() {
        downloadLoadingModal.classList.add('hidden');
        if (downloadProgressInterval) {
            clearInterval(downloadProgressInterval);
            downloadProgressInterval = null;
        }
        currentDownloadAbortController = null;
    }
    
    function cancelCurrentDownload() {
        if (currentDownloadAbortController) {
            currentDownloadAbortController.abort();
        }
        hideDownloadLoading();
    }
    
    function showDeleteConfirmation(title, message, action) {
        deleteTitle.textContent = title;
        deleteMessage.textContent = message;
        pendingDeleteAction = action;
        deleteModal.classList.remove('hidden');
    }
    
    function executeDeleteAction() {
        if (pendingDeleteAction) {
            pendingDeleteAction();
        }
        deleteModal.classList.add('hidden');
        pendingDeleteAction = null;
    }
    
    function clearSharedFiles() {
        fetch('/clear_shared', { method: 'POST' })
            .then(response => response.json())
            .then(data => {
                showAlert(`Cleared ${data.cleared_count} shared files`, 'success');
                loadSharedFiles();
            })
            .catch(error => {
                console.error('Error clearing shared files:', error);
                showAlert('Failed to clear shared files', 'error');
            });
    }
    
    function clearPacket(packetName) {
        fetch(`/clear_packet/${packetName}`, { method: 'POST' })
            .then(response => response.json())
            .then(data => {
                showAlert(`Deleted packet "${packetName}"`, 'success');
                loadPackets();
                
                // If current packet was cleared, reset
                if (currentPacket === packetName) {
                    currentPacket = null;
                    currentPacketInfo.classList.add('hidden');
                    currentPacketInfoMobile.classList.add('hidden');
                }
            })
            .catch(error => {
                console.error('Error clearing packet:', error);
                showAlert('Failed to delete packet', 'error');
            });
    }
    
    function clearAllPackets() {
        fetch('/clear_all_packets', { method: 'POST' })
            .then(response => response.json())
            .then(data => {
                showAlert(`Cleared all packets`, 'success');
                loadPackets();
                
                // Reset current packet
                currentPacket = null;
                currentPacketInfo.classList.add('hidden');
                currentPacketInfoMobile.classList.add('hidden');
            })
            .catch(error => {
                console.error('Error clearing all packets:', error);
                showAlert('Failed to clear all packets', 'error');
            });
    }
    
    function checkConnection() {
        fetch('/health')
            .then(response => {
                const statusElement = document.querySelector('#connection-status div');
                const textElement = document.querySelector('#connection-status span');
                
                if (response.ok) {
                    statusElement.classList.remove('bg-red-500');
                    statusElement.classList.add('bg-green-500');
                    textElement.textContent = 'Connected';
                } else {
                    throw new Error('Server not responding properly');
                }
            })
            .catch(error => {
                const statusElement = document.querySelector('#connection-status div');
                const textElement = document.querySelector('#connection-status span');
                
                statusElement.classList.remove('bg-green-500');
                statusElement.classList.add('bg-red-500');
                textElement.textContent = 'Disconnected';
            });
    }
    
    function updateLastUpdated() {
        const now = new Date();
        document.getElementById('last-updated').textContent = now.toLocaleTimeString();
    }
    
    function showAlert(message, type) {
        // Set alert type
        alertToast.classList.remove('hidden', 'border-red-300', 'border-green-300', 'border-yellow-300', 'dark:border-red-500', 'dark:border-green-500', 'dark:border-yellow-500');
        
        switch (type) {
            case 'success':
                alertToast.classList.add('border-green-300', 'dark:border-green-500', 'border');
                alertIcon.className = 'fas fa-check-circle text-green-500 text-lg mr-3 mt-0.5';
                break;
            case 'error':
                alertToast.classList.add('border-red-300', 'dark:border-red-500', 'border');
                alertIcon.className = 'fas fa-exclamation-circle text-red-500 text-lg mr-3 mt-0.5';
                break;
            case 'warning':
                alertToast.classList.add('border-yellow-300', 'dark:border-yellow-500', 'border');
                alertIcon.className = 'fas fa-exclamation-triangle text-yellow-500 text-lg mr-3 mt-0.5';
                break;
            default:
                alertIcon.className = 'fas fa-info-circle text-blue-500 text-lg mr-3 mt-0.5';
        }
        
        alertMessage.textContent = message;
        alertToast.classList.remove('-translate-y-16');
        alertToast.classList.add('translate-y-0');
        
        // Auto hide after 4 seconds
        setTimeout(hideAlert, 4000);
    }
    
    function hideAlert() {
        alertToast.classList.remove('translate-y-0');
        alertToast.classList.add('-translate-y-16');
        
        setTimeout(() => {
            alertToast.classList.add('hidden');
        }, 300);
    }
    
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}); 