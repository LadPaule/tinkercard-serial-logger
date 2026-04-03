//Todo:  content.js - Runs in the Tinkercad page context
(function() {
    //Todo:  Check if we've already initialized
    if (window.__serialLoggerInitialized) return;
    window.__serialLoggerInitialized = true;

    console.log('Tinkercad Serial Logger content script loaded and running');

    //Todo:  Function to get serial logs from the specific div
    function getSerialLogs() {
        //Todo:  Try multiple possible selectors in case Tinkercad changes class names
        const selectors = [
            '.code_panel__serial__content__text.js-code_panel__serial__text.js-code_editor__serial-monitor__content',
            '.code_panel__serial__content__text',
            '.js-code_panel__serial__text',
            '[class*="serial__content"]',
            '[class*="serial-monitor"]'
        ];
        
        let serialDiv = null;
        for (const selector of selectors) {
            serialDiv = document.querySelector(selector);
            if (serialDiv) {
                console.log('Found serial div with selector:', selector);
                break;
            }
        }
        
        if (!serialDiv) {
            console.warn('Serial log container not found. Available classes:', 
                Array.from(document.querySelectorAll('[class*="serial"]')).map(el => el.className));
            return null;
        }

        const logText = serialDiv.innerText || serialDiv.textContent;
        if (!logText.trim()) {
            console.log('Serial container found but empty');
            return [];
        }

        console.log('Raw serial text length:', logText.length);

        //Todo:  Parse logs - each line is a data point
        const lines = logText.trim().split(/\r?\n/);
        const parsedData = [];
        let validCount = 0;
        let invalidCount = 0;

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            //Todo:  Split by comma and clean each value
            const parts = line.split(',').map(part => part.trim());
            
            //Todo:  Validate we have exactly 4 variables
            if (parts.length === 4) {
                parsedData.push({
                    index: validCount + 1,
                    var1: parts[0],
                    var2: parts[1],
                    var3: parts[2],
                    var4: parts[3],
                    raw: line
                });
                validCount++;
            } else {
                invalidCount++;
                console.warn(`Skipping line ${i + 1}: expected 4 values, got ${parts.length} - "${line}"`);
            }
        }

        console.log(`Parsed ${validCount} valid entries, skipped ${invalidCount} invalid lines`);
        return parsedData;
    }

    //Todo:  check if content script is ready
    function isReady() {
        return true;
    }

    //Todo:  Listen for messages from popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        console.log('Content script received message:', request);
        
        if (request.action === 'getSerialData') {
            try {
                const data = getSerialLogs();
                sendResponse({ success: true, data: data });
            } catch (error) {
                console.error('Error getting serial data:', error);
                sendResponse({ success: false, error: error.message });
            }
        } else if (request.action === 'ping') {
            sendResponse({ success: true, status: 'ready' });
        }
        
        return true;
    });

    //Todo:  Notify that content script is ready
    window.dispatchEvent(new CustomEvent('serialLoggerReady'));
    

    window.tinkercadSerialLogger = {
        getLogs: getSerialLogs,
        version: '1.0'
    };

    console.log('Tinkercad Serial Logger ready. Use window.tinkercadSerialLogger.getLogs() in console to test.');
})();