const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

(async function runUITest() {
    // Configure headless Chrome for GitHub Actions execution
    let options = new chrome.Options();
    options.addArguments('--headless=new');
    options.addArguments('--no-sandbox');
    options.addArguments('--disable-dev-shm-usage');

    let driver = await new Builder()
        .forBrowser('chrome')
        .setChromeOptions(options)
        .build();

    try {
        console.log('Navigating to Web App at http://127.0.0.1:3000 ...');
        await driver.get('http://127.0.0.1:3000');

        // Locate password field and submit button
        let passwordInput = await driver.findElement(By.name('password'));
        let submitButton = await driver.findElement(By.css('button[type="submit"]'));

        // Test invalid password submission
        await passwordInput.sendKeys('12345');
        await submitButton.click();

        // Verify page response / state
        await driver.wait(until.elementLocated(By.name('password')), 5000);
        console.log('UI Test Passed: Failed password attempt retained user on login page.');

    } catch (error) {
        console.error('UI Test Failed:', error);
        process.exit(1);
    } finally {
        await driver.quit();
    }
})();