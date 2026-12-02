import { By } from 'selenium-webdriver'
import BasePage from './BasePage.js'

export default class HomePage extends BasePage {
  constructor(driver, baseUrl, timeoutMs) {
    super(driver, baseUrl, timeoutMs)
    this.heading = By.id('welcome-title')
    this.userEmail = By.css('.app-user')
    this.logoutButton = By.xpath(
      "//button[normalize-space(.)='Cerrar sesión']",
    )
  }

  async open() {
    await this.navigateTo('/')
  }

  async waitUntilOpen() {
    return this.waitForElement(this.heading)
  }

  async isOpen() {
    return this.isVisible(this.heading)
  }

  async getHeading() {
    return this.getText(this.heading)
  }

  async getUserEmail() {
    return this.getText(this.userEmail)
  }

  async isLogoutAvailable() {
    return this.isVisible(this.logoutButton)
  }

  async clearStoredToken() {
    await this.driver.executeScript(
      "window.localStorage.removeItem('stockflow_token')",
    )
  }

  async getStoredToken() {
    return this.driver.executeScript(
      "return window.localStorage.getItem('stockflow_token')",
    )
  }

  async logout() {
    await this.clickElement(this.logoutButton)
    await this.waitForPath('/login')
  }
}
