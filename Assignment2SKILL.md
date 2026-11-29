Use the Page Object Model (POM) for all Playwright tests. Keep all locators inside the Page Object class.
Properties hold locators inside the Page Object class. Use methods to perform actions with those properties. When an action needs test data, pass it from the test as a method parameter.
Export the Page Object class. The test imports that class, creates an instance using the Playwright page, and calls its methods for actions like filling in the email and clicking Sign In.
For any check that needs a locator, keep the locator and the assertion inside the Page Object class, and call the corresponding verification method from the test.
