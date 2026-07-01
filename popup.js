document.addEventListener('DOMContentLoaded', function () {
  const categorySelect = document.getElementById('category');
  const saveButton = document.getElementById('saveButton');
  const itemList = document.getElementById('itemList');
  const itemPreview = document.getElementById('itemPreview');
  
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    const tabTitle = tabs[0].title;
    const truncatedTitle = tabTitle.length > 50 ? tabTitle.substring(0, 50) + '...' : tabTitle;
    itemPreview.textContent = truncatedTitle;
  });

  saveButton.addEventListener('click', function () {
    const selectedCategory = categorySelect.value;
    itemPreview.textContent = "";
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      const url = tabs[0].url;
      const tabTitle = tabs[0].title;
      const truncatedTitle = tabTitle.length > 50 ? tabTitle.substring(0, 50) + '...' : tabTitle;

      chrome.storage.sync.get('savedItems', function (data) {
        const savedItems = data.savedItems || [];
        savedItems.push({ category: selectedCategory, url, title: truncatedTitle });
        chrome.storage.sync.set({ savedItems });

        updateShoppingList(savedItems);
      });
    });
  });

  chrome.storage.sync.get('savedItems', function (data) {
    const savedItems = data.savedItems || [];
    updateShoppingList(savedItems);
  });

  function updateShoppingList(savedItems) {
    const itemsByCategory = {};

    savedItems.forEach(item => {
      if (!itemsByCategory[item.category]) {
        itemsByCategory[item.category] = [];
      }
      itemsByCategory[item.category].push(item);
    });

    itemList.innerHTML = '';

    for (const category in itemsByCategory) {
      const categoryHeader = document.createElement('h2');
      categoryHeader.textContent = category;
      itemList.appendChild(categoryHeader);

      const categoryList = document.createElement('ul');
      categoryList.className = 'category-list';

      itemsByCategory[category].forEach(item => {
        const listItem = document.createElement('li');
        listItem.innerHTML = `
          <div class="item-container">
            <div class="item-info">
              <a href="${item.url}" target="_blank">${item.title}</a>
            </div>
            <button class="deleteButton" data-url="${item.url}">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>`;
        categoryList.appendChild(listItem);
      });

      itemList.appendChild(categoryList);
    }

    const deleteButtons = document.querySelectorAll('.deleteButton');
    deleteButtons.forEach(button => {
      button.addEventListener('click', function () {
        const urlToDelete = button.getAttribute('data-url');
        deleteItem(urlToDelete);
        button.parentElement.parentElement.remove(); 
      });
    });
  }

  function deleteItem(urlToDelete) {
    chrome.storage.sync.get('savedItems', function (data) {
      const savedItems = data.savedItems || [];
      const updatedItems = savedItems.filter(item => item.url !== urlToDelete);
      chrome.storage.sync.set({ savedItems: updatedItems });
    });
  }
});
