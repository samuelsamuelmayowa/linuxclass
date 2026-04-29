let count = 0;

const countDisplay = document.getElementById("count");   // i have grab the count element inside the html file to make use for 


function increaseCount() {

  count++;

  countDisplay.textContent = count;

}

function decreaseCount() {


  count--;

  countDisplay.textContent = count;

}

function resetCount() {


  count = 0;

  countDisplay.textContent = count;

}
