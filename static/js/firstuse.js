// First Use Welcome Dialog
document.addEventListener('DOMContentLoaded', function() {
    // Check if this is the first visit
    if (!localStorage.getItem('firstUseShown')) {
        // Wait a bit for the page to load completely
        setTimeout(showWelcomeDialog, 1000);
    }
});

function showWelcomeDialog() {
    // Create the dialog overlay
    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    overlay.id = 'welcome-overlay';
    
    // Create the dialog content
    overlay.innerHTML = `
        <div class="bg-white dark:bg-gray-800 rounded-xl p-6 mx-4 w-full max-w-md transform transition-all duration-300 scale-95 opacity-0">
            <div class="text-center">
                <div class="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                    <img src="/static/img/addict.png" class="bg-gray-200 rounded-full"></img>
                </div>

                <p class="text-gray-600 dark:text-gray-400 mb-2 text-lg">سمعني اهداك صفر الترمة واش غنبقا دايم ليك</p>
                <p class="text-sm text-gray-500 dark:text-gray-500 mb-6">
                   ترجل شوية
                </p>
                <button id="close-welcome-btn" class="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded-lg font-medium transition-all transform hover:scale-105">
                    <i class="fas fa-check mr-2"></i> فهمت، دعنا نبدأ!
                </button>
                <div class="mt-3 flex items-center justify-center">
                    <input type="checkbox" id="dont-show-again" class="mr-2 h-4 w-4 text-blue-600 rounded">
                    <label for="dont-show-again" class="text-sm text-gray-500 dark:text-gray-400">لا تظهر هذه الرسالة مرة أخرى</label>
                </div>
            </div>
        </div>
    `;
    
    // Add to page
    document.body.appendChild(overlay);
    
    // Animate in
    setTimeout(() => {
        const dialog = overlay.querySelector('div');
        dialog.classList.remove('scale-95', 'opacity-0');
        dialog.classList.add('scale-100', 'opacity-100');
    }, 100);
    
    // Add event listener to close button
    document.getElementById('close-welcome-btn').addEventListener('click', function() {
        const dontShowAgain = document.getElementById('dont-show-again').checked;
        
        if (dontShowAgain) {
            localStorage.setItem('firstUseShown', 'true');
        }
        
        // Animate out
        const dialog = overlay.querySelector('div');
        dialog.classList.remove('scale-100', 'opacity-100');
        dialog.classList.add('scale-95', 'opacity-0');
        
        setTimeout(() => {
            overlay.remove();
        }, 300);
    });
    
    // Also close when clicking outside
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            const dontShowAgain = document.getElementById('dont-show-again').checked;
            
            if (dontShowAgain) {
                localStorage.setItem('firstUseShown', 'true');
            }
            
            // Animate out
            const dialog = overlay.querySelector('div');
            dialog.classList.remove('scale-100', 'opacity-100');
            dialog.classList.add('scale-95', 'opacity-0');
            
            setTimeout(() => {
                overlay.remove();
            }, 300);
        }
    });
}