//add food
$(document).ready(function() {
    $("#submitFood").click(function() {
        
        var formData = new FormData($("#foodForm")[0]);
        // var formData = new FormData();
        formData.append('food_name', $('#title').val());  // Example data
        formData.append('food_price', $('#price').val());   // Example data
        formData.append('food_quantity', $('#quantity').val());
        formData.append('category', $('#food_category').val());
        formData.append('food_status', $('#status').val());
        formData.append('food_image', $('#food_image')[0].files[0]);

        $.ajax({
            type: "POST",
            url: "http://localhost:5000/add_food",
            data: formData,
            contentType: false,
            processData: false,
            success: function(response) {
                console.log(response);
                $("#message").text(response.message);
                 // Hide the modal upon successful addition
                 $("#addFoodModal").modal("hide");
                 // Display a success alert
                alert("Food added successfully!");
            },
            error: function(error) {
                if (error.responseJSON && error.responseJSON.error) {
                    $("#message").text("Error adding food: " + error.responseJSON.error);
                } else {
                    $("#message").text("An unknown error occurred.");
                }
            }
        });
    });
});
//显示食物的信息 + 筛选
$(document).ready(function() {
    // 请求类别信息并填充下拉菜单
    $.ajax({
        type: "GET",
        url: "http://localhost:5000/get_categories", // 替换为获取类别列表的API端点
        success: function(response) {
            populateCategories(response.categories);
            loadFoods("all"); // 加载默认类别的食物信息
        },
        error: function(error) {
            console.error("Error loading categories:", error);
        }
    });

    function populateCategories(categories) {
        const categoryFilter = $("#categoryFilter");

        // 添加“全部”选项
        categoryFilter.append($("<option>").val("all").text("ALL"));

        // 添加类别选项
        categories.forEach(category => {
            categoryFilter.append($("<option>").val(category).text(category));
        });

         // 监听下拉菜单的选择变化事件
        categoryFilter.change(function() {
            const selectedCategory = $(this).val();
            loadFoods(selectedCategory);
        });

        // 默认加载全部食物信息
        loadFoods("all");
    }

    // 加载指定类别的食物信息
    function loadFoods(category) {
        $.ajax({
            type: "POST",
            url: "http://localhost:5000/show_food", // 替换为你的API端点
            data: { category: category },
            success: function(response) {
                displayFoods(response.food_info);
            },
            error: function(error) {
                console.error("Error loading food data:", error);
            }
        });
    }

    function displayFoods(foods) {
        const foodContainer = $("#foodContainer");
        foodContainer.empty(); // 清空之前的内容

        foods.forEach(food => {
            const foodElement = $("<div>").addClass("col-md-6 mb-4"); // Bootstrap栅格，占用1/3的列宽
            const cardElement = $("<div>").addClass("card");
            const imageElement = $("<img>").attr({
                src: food.food_image,
                alt: food.food_name
                }).addClass("card-img-top img-fluid food-image");
                cardElement.append(imageElement);

            const cardBody = $("<div>").addClass("card-body");
            const nameElement = $("<h5>").addClass("card-title").text(food.food_name);
                cardBody.append(nameElement);

            const priceElement = $("<p>").addClass("card-text").text("价格：RM" + food.food_price);
                cardBody.append(priceElement);

            cardElement.append(cardBody);
            foodElement.append(cardElement);
            foodContainer.append(foodElement);
        });
    }

  
});   

   