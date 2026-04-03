//Todo:  Handles UI interactions with retry logic
let currentData = null;

document.addEventListener('DOMContentLoaded', () => {
    const captureBtn = document.getElementById('captureBtn');
    const exportBtn = document.getElementById('exportBtn');
    const clearBtn = document.getElementById('clearBtn');
    const statusDiv = document.getElementById('status');
    const previewSection = document.getElementById('previewSection');
    const logPreview = document.getElementById('logPreview');
    const statsDiv = document.getElementById('stats');

    //Todo:  Load any previously stored data
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['serialData'], (result) => {
            if (result && result.serialData && result.serialData.length > 0) {
                currentData = result.serialData;
                updateUI();
                statusDiv.innerHTML = '✅ Loaded previously captured data';
                statusDiv.style.background = '#e8f5e9';
                statusDiv.style.color = '#2e7d32';
            }
        });
    }

    //Todo:  Function to check if content script is ready
    async function isContentScriptReady(tabId) {
        try {
            const response = await chrome.tabs.sendMessage(tabId, { action: 'ping' });
            return response && response.success;
        } catch (error) {
            return false;
        }
    }

    //Todo:  Function to inject content script if needed
    async function ensureContentScript(tabId) {
        try {
            //Todo:  Try to ping first
            const isReady = await isContentScriptReady(tabId);
            if (isReady) return true;
            
            //Todo:  If not ready, inject the content script
            console.log('Content script not ready, injecting...');
            await chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['content.js']
            });
            
            //Todo:  Wait a bit for the script to initialize
            await new Promise(resolve => setTimeout(resolve, 500));
            
            //Todo:  Try again
            const retryReady = await isContentScriptReady(tabId);
            return retryReady;
        } catch (error) {
            console.error('Failed to inject content script:', error);
            return false;
        }
    }

    captureBtn.addEventListener('click', async () => {
        statusDiv.innerHTML = '⏳ Connecting to simulation...';
        statusDiv.style.background = '#fff3e0';
        statusDiv.style.color = '#e65100';
        
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab.url.includes('tinkercad.com')) {
                throw new Error('Please navigate to a Tinkercad simulation page');
            }

            //Todo:  Ensure content script is loaded
            const isInjected = await ensureContentScript(tab.id);
            if (!isInjected) {
                throw new Error('Could not load logger into the page. Please refresh the Tinkercad page and try again.');
            }

            statusDiv.innerHTML = '⏳ Capturing logs...';
            
            //Todo:  Try multiple times with delay in case the serial monitor updates
            let response = null;
            let retries = 9;
            
            for (let i = 0; i < retries; i++) {
                try {
                    response = await chrome.tabs.sendMessage(tab.id, { action: 'getSerialData' });
                    if (response && response.success) break;
                } catch (err) {
                    console.log(`Attempt ${i + 1} failed:`, err);
                    if (i === retries - 1) throw err;
                    await new Promise(resolve => setTimeout(resolve, 500));
                }
            }
            
            if (response && response.success) {
                if (!response.data || response.data.length === 0) {
                    statusDiv.innerHTML = '⚠️ No serial data found. Make sure your simulation is running and the serial monitor shows output.';
                    statusDiv.style.background = '#ffebee';
                    statusDiv.style.color = '#c62828';
                    return;
                }
                
                currentData = response.data;
                
                //Todo:  Store for persistence if available
                if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                    chrome.storage.local.set({ serialData: currentData });
                }
                
                statusDiv.innerHTML = `✅ Captured ${currentData.length} log entries`;
                statusDiv.style.background = '#e8f5e9';
                statusDiv.style.color = '#2e7d32';
                updateUI();
            } else {
                throw new Error(response?.error || 'No data received');
            }
        } catch (error) {
            console.error('Capture error:', error);
            
            let errorMessage = error.message;
            if (error.message.includes('Could not establish connection')) {
                errorMessage = 'Cannot connect to the Tinkercad page. Please refresh the Tinkercad tab and try again.';
            } else if (error.message.includes('receiving end does not exist')) {
                errorMessage = 'The logger is not active. Please refresh the Tinkercad page and click capture again.';
            }
            
            statusDiv.innerHTML = `❌ Error: ${errorMessage}`;
            statusDiv.style.background = '#ffebee';
            statusDiv.style.color = '#c62828';
        }
    });

    exportBtn.addEventListener('click', () => {
        if (!currentData || currentData.length === 0) {
            statusDiv.innerHTML = '⚠️ No data to export. Capture logs first.';
            return;
        }

        //Todo:  Generate CSV content
        const csvRows = [];
        csvRows.push('Index,DeviceId,TimeStamp,TemperatureReading,BinaryCode,Raw_Data');
        
        for (const entry of currentData) {
            csvRows.push(`"${entry.index}","${escapeCsv(entry.var1)}","${escapeCsv(entry.var2)}","${escapeCsv(entry.var3)}","${escapeCsv(entry.var4)}","${escapeCsv(entry.raw)}"`);
        }
        
        const csvContent = csvRows.join('\n');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `tinkercad_serial_logs_${timestamp}.csv`;
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        
        if (typeof chrome !== 'undefined' && chrome.downloads) {
            chrome.downloads.download({
                url: url,
                filename: filename,
                saveAs: true
            }, (downloadId) => {
                if (chrome.runtime.lastError) {
                    statusDiv.innerHTML = '❌ Download failed: ' + chrome.runtime.lastError.message;
                } else {
                    statusDiv.innerHTML = `📁 Exported ${currentData.length} entries to ${filename}`;
                }
                URL.revokeObjectURL(url);
            });
        } else {
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            statusDiv.innerHTML = `📁 Exported ${currentData.length} entries to ${filename}`;
        }
    });

    clearBtn.addEventListener('click', () => {
        currentData = null;
        
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
            chrome.storage.local.remove('serialData');
        }
        
        previewSection.style.display = 'none';
        exportBtn.disabled = true;
        statusDiv.innerHTML = '🗑️ Data cleared. Ready to capture new logs.';
        statusDiv.style.background = '#e3f2fd';
        statusDiv.style.color = '#1976d2';
    });

    function updateUI() {
        if (currentData && currentData.length > 0) {
            exportBtn.disabled = false;
            previewSection.style.display = 'block';
            
            const previewEntries = currentData.slice(0, 5);
            const previewHtml = previewEntries.map(entry => 
                `${entry.index}: ${entry.var1}, ${entry.var2}, ${entry.var3}, ${entry.var4}`
            ).join('\n');
            
            logPreview.textContent = previewHtml;
            statsDiv.textContent = `Total: ${currentData.length} entries | Variables: 4 columns`;
            
            if (currentData.length > 5) {
                logPreview.textContent += `\n... and ${currentData.length - 5} more`;
            }
        } else {
            exportBtn.disabled = true;
            previewSection.style.display = 'none';
        }
    }

    function escapeCsv(value) {
        if (value === undefined || value === null) return '';
        return String(value).replace(/"/g, '""');
    }
});