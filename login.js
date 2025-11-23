//login
$(document).ready(function() {
    $("#login-form").submit(function(event) {
        event.preventDefault();

        var username = $("#username").val();
        var password = $("#password").val();

        $.ajax({
            url: "http://localhost:5000/login", // 根据你的实际后端地址调整
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify({
                username: username,
                password: password
            }),
            success: function(response) {
                if (response.status === "success") {
                    alert("Login successful!");
                    localStorage.setItem("session_id", response.session_id); // 保存会话 ID
                    window.location.href = "dashboard.html"; // 跳转到dashboard.html
                } else {
                    alert("Login failed. Please check your credentials.");
                }
            }
        });
    });
});

//logout
$(document).ready(function() {
    $("#logout-button").click(function() {
        var session_id = localStorage.getItem("session_id"); // 获取存储的会话 ID
        $.ajax({
            url: "http://localhost:5000/logout", // 根据你的实际后端地址调整
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify({
                session_id: session_id // 替换为实际的 session_id
            }),
            success: function(response) {
                if (response.status === "success") {
                    alert("Logged out successfully!");
                    window.location.href = "loginPage.html"; // 跳转回登录页面
                } else {
                    alert("Logout failed. Please try again.");
                }
            }
        });
    });
});

// show picture
$(document).ready(function() {
    // Fetch image names from the database
    $.ajax({
        url: 'http://localhost:5000/get_images',  // A new route to handle getting image names from the database
        type: 'POST',
        success: function(response) {
            // console.log(response);
            var indicators = $('#carousel-indicators');
            var carouselInner = $('#carousel-inner');

            for (var i = 0; i < response.image_names.length; i++) {
                var indicator = $('<li></li>').attr('data-target', '#carouselExampleIndicators').attr('data-slide-to', i);
                var carouselItem = $('<div></div>').addClass('carousel-item');

                if (i === 0) {
                    indicator.addClass('active');
                    carouselItem.addClass('active');
                }

                var imageSrc = 'uploads/' + response.image_names[i];
                var image = $('<img>').addClass('d-block w-100').attr('src', imageSrc);

                carouselInner.append(carouselItem.append(image));
                indicators.append(indicator);
            }
        },
        error: function(error) {
            console.log('Error: ' + error);
        }
    });
});
// add modal
document.getElementById("addBtn").addEventListener("click", function() {
    $('#addFoodModal').modal('show');
});
// 获取并显示食物标题列表
$(document).ready(function () {
    $.ajax({
        type: 'POST',
        url: 'http://localhost:5000/get_foodCaption', // 替换为实际的 Flask 后端路由
        success: function (response) {
            console.log(response.food_categorys);
            var captionList = response.food_captions;
            var captionHtml = '';
            captionList.forEach(function (caption_item) {
                console.log(caption_item.inputType);
                captionHtml += '<div class="row caption-item">' +
                    '<div class="col-md-3">' + caption_item.caption + '  :'+ '</div>' +
                    '<div class="col-md-9">' ;
                    
                // 根据 input_type 添加不同类型的输入框
                var inputElement = document.createElement("input");
                inputElement.classList.add("form-control");  // 添加 Bootstrap 样式类
                if (caption_item.inputType === 'TEXT') {
                    // inputElement.type = "text";
                    // inputElement.placeholder = "Enter text";
                    if (caption_item.caption === 'Title') {
                        inputElement.type = "text";
                        inputElement.id = "title";  // Assign a unique ID for the title input
                        inputElement.placeholder = "Enter title";
                    } else if (caption_item.caption === 'Price') {
                        inputElement.type = "text";
                        inputElement.id = "price";  // Assign a unique ID for the price input
                        inputElement.placeholder = "Enter price";
                    }
                } else if (caption_item.inputType === 'NUMBER') {
                    inputElement.type = "number";
                    inputElement.id ="quantity";
                    inputElement.placeholder = "Number";
                } else if (caption_item.inputType === 'IMAGE') {
                    inputElement.type = "file";
                    inputElement.id ="food_image";
                    inputElement.classList.add("form-control-file");  // 添加 Bootstrap 样式类
                } else if (caption_item.inputType === 'SELECT') {
                    inputElement = document.createElement("select");
                    inputElement.classList.add("form-control");  // 添加 Bootstrap 样式类
                    var captionType = caption_item.caption;
                    if(captionType === 'Category'){
                        inputElement.id = "food_category";
                        categoryList = response.food_categorys;
                        categoryList.forEach(function (category_item){
                            var option = document.createElement("option");
                            option.value = category_item;
                            option.textContent = category_item;
                            inputElement.appendChild(option);
                        })
                    }else if(captionType === 'Status'){
                        inputElement.id = "status";
                        statusList = response.food_status;
                        statusList.forEach(function (status_item){
                            var option = document.createElement("option");
                            option.value = status_item.value;
                            option.textContent = status_item.status;
                            inputElement.appendChild(option);
                        })
                    }
                   
                }

                captionHtml += inputElement.outerHTML + '</div></div>';
            });
            $('#foodForm').html(captionHtml);
        },
        error: function(xhr, status, error) {
            console.log("Error: " + error);
            console.log("Status: " + status);
            console.log(xhr.responseText);
            alert('An error occurred. Please try again.');
        }
    });
});




