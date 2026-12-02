import { By } from 'selenium-webdriver'
import BasePage from './BasePage.js'

export default class LoginPage extends BasePage {
  constructor(driver, baseUrl, timeoutMs) {
    super(driver, baseUrl, timeoutMs)
    this.title = By.id('login-title')
    this.emailInput = By.id('email')
    this.passwordInput = By.id('password')
    this.submitButton = By.css('button[type="submit"]')
    this.errorMessage = By.css('[role="alert"]')
    this.sessionCheckingMessage = By.xpath(
      "//p[normalize-space(.)='Verificando sesión...']",
    )
  }

  async open() {
    await this.navigateTo('/login')
  }

  async waitUntilOpen() {
    return this.waitForElement(this.title)
  }

  async getHeading() {
    return this.getText(this.title)
  }

  async enterCredentials({ email, password }) {
    await this.enterText(this.emailInput, email)
    await this.enterText(this.passwordInput, password)
  }

  async submit() {
    await this.clickElement(this.submitButton)
  }

  async login(credentials) {
    await this.enterCredentials(credentials)
    await this.submit()
  }

  async waitForErrorMessage() {
    return this.waitForElement(this.errorMessage)
  }

  async getErrorMessage() {
    return this.getTextIfPresent(this.errorMessage)
  }

  async isSessionCheckingVisible() {
    return this.isVisible(this.sessionCheckingMessage)
  }

  async isSubmitting() {
    const buttons = await this.driver.findElements(this.submitButton)
    if (buttons.length === 0) {
      return false
    }
    return (
      (await buttons[0].getText()) === 'Iniciando sesión...' &&
      !(await buttons[0].isEnabled())
    )
  }
}
