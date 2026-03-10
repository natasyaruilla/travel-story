class BasePage {
  constructor(title) {
    this.title = title; 
  }

  render() {
    throw new Error("Method render harus diimplementasikan oleh class turunan");
  }

  afterRender() {}

  showPageTitle() {
    console.log("Page:", this.title);
  }
  showMessage(message, type = "info") {
    if (type === "error") {
        console.error(message);
    } else if (type === "warning") {
        console.warn(message);
    } else {
        console.log(message);
    }
  } 
}

export default BasePage;