import { until } from 'selenium-webdriver'

export default class BasePage {
  constructor(driver, baseUrl, timeoutMs) {
    this.driver = driver
    this.baseUrl = baseUrl
    this.timeoutMs = timeoutMs
  }

  async navigateTo(path) {
    const url = new URL(path, `${this.baseUrl}/`)
    await this.driver.get(url.toString())
  }

  async getCurrentPath() {
    return new URL(await this.driver.getCurrentUrl()).pathname
  }

  async reload() {
    await this.driver.navigate().refresh()
  }

  async waitForElement(locator, timeoutMs = this.timeoutMs) {
    const element = await this.driver.wait(
      until.elementLocated(locator),
      timeoutMs,
      `Timed out waiting for element: ${locator}`,
    )
    await this.driver.wait(
      until.elementIsVisible(element),
      timeoutMs,
      `Element did not become visible: ${locator}`,
    )
    return element
  }

  async isVisible(locator) {
    const elements = await this.driver.findElements(locator)
    for (const element of elements) {
      if (await element.isDisplayed()) {
        return true
      }
    }
    return false
  }

  async clickElement(locator) {
    const element = await this.waitForElement(locator)
    await element.click()
  }

  async enterText(locator, value) {
    const element = await this.waitForElement(locator)
    await element.clear()
    await element.sendKeys(value)
  }

  async getText(locator) {
    const element = await this.waitForElement(locator)
    return element.getText()
  }

  async getTextIfPresent(locator) {
    const elements = await this.driver.findElements(locator)
    if (elements.length === 0 || !(await elements[0].isDisplayed())) {
      return ''
    }
    return elements[0].getText()
  }

  async waitForPath(path) {
    await this.driver.wait(
      async () => (await this.getCurrentPath()) === path,
      this.timeoutMs,
      `Timed out waiting for URL path: ${path}`,
    )
  }
}
