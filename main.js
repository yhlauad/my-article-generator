// Webhook Configuration
const WEBHOOK_URL = 'https://n8n-1306.zeabur.app/webhook/weel-articles'; // Replace with your actual n8n webhook URL

document.addEventListener('DOMContentLoaded', () => {
    const urlInput = document.getElementById('url-input');
    const generateBtn = document.getElementById('generate-btn');
    const btnText = generateBtn.querySelector('.btn-text');
    const btnIcon = generateBtn.querySelector('.btn-icon');
    const loader = document.getElementById('btn-loader');
    const statusMessage = document.getElementById('status-message');
    const messageText = document.getElementById('message-text');

    generateBtn.addEventListener('click', async () => {
        const referenceUrl = urlInput.value.trim();

        if (!referenceUrl) {
            showStatus('Please enter a valid URL', 'error');
            return;
        }

        if (!isValidUrl(referenceUrl)) {
            showStatus('Please enter a valid URL (e.g., https://example.com)', 'error');
            return;
        }

        // Set Loading State
        setLoading(true);
        hideStatus();

        try {
            const response = await fetch(WEBHOOK_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    url: referenceUrl,
                    timestamp: new Date().toISOString()
                }),
            });

            if (response.ok) {
                showStatus('Success! The article generation has been triggered.', 'success');
                urlInput.value = ''; // Clear input on success
            } else {
                throw new Error(`Failed to trigger workflow: ${response.statusText}`);
            }
        } catch (error) {
            console.error('Error triggering webhook:', error);
            if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
                showStatus('Network or CORS error. Please ensure n8n allows cross-origin requests.', 'error');
            } else {
                showStatus('Trigger failed: ' + error.message, 'error');
            }
        } finally {
            setLoading(false);
        }
    });

    function setLoading(isLoading) {
        generateBtn.disabled = isLoading;
        if (isLoading) {
            btnText.style.display = 'none';
            btnIcon.style.display = 'none';
            loader.style.display = 'block';
        } else {
            btnText.style.display = 'block';
            btnIcon.style.display = 'block';
            loader.style.display = 'none';
        }
    }

    function showStatus(message, type) {
        messageText.textContent = message;
        statusMessage.className = `status-message status-${type}`;

        // Remove existing icon (could be <i> or <svg> after Lucide runs)
        const oldIcon = statusMessage.querySelector('i, svg');
        if (oldIcon) oldIcon.remove();

        // Create new icon element
        const icon = document.createElement('i');
        if (type === 'success') {
            icon.setAttribute('data-lucide', 'check-circle');
            icon.className = 'success-icon';
        } else {
            icon.setAttribute('data-lucide', 'alert-circle');
            icon.className = 'error-icon';
        }

        // Insert at the beginning of statusMessage
        statusMessage.insertBefore(icon, messageText);

        // Re-run lucide to update the icon
        if (window.lucide) {
            window.lucide.createIcons();
        }

        statusMessage.classList.remove('hidden');
    }

    function hideStatus() {
        statusMessage.classList.add('hidden');
    }

    function isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }
});
