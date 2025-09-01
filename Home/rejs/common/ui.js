var WINDOW_USER_CURRENCY_UNIT = '$';
var WINDOW_USER_CART_NUMBER= 0;
var WINDOW_USER_RATE = 1;
var WINDOW_USER_INFO = null;
var CHAT_APP_INIT = false
$(function() {
	// pushMessageEvent()
	cartShow(); //购物车显隐
	bannerSlider(); //首页Banner图
	cartInfoSlide(); // cart页面 pcb详细查看
	pcbTabs1List(); // PCB tabs 切换
	ajaxFunc();
	cartEmp(); //购物车为空
	cuntNav();
	dressBlock();
	pageAutoLogin() //检查用户登陆
	maskHeight()
	subMail() // 邮箱订阅
	alertMailFuc() //邮箱优惠10刀活动
  clsosUserAds();
	mouseCaptureSize();
//	userMessageActive();
	// autoCopyrightPosition();
	
	if (document.body.clientWidth > 960) {
		goTop(); //go to top！ 
		// livechart(); //在线聊天
	} else {
		mobFuc();
	};
	DropNav('.drop-nav'); //顶部二级导航
	
			
	if ($('.mob-banner').length > 0) {
		var unslider = $('.mob-banner').unslider({
			arrows: false,
			speed: 500, //  The speed to animate each slide (in milliseconds)
			delay: 3000, //  The delay between slide animations (in milliseconds)
			complete: function() {

			}, //  A function that gets called after every slide animation
			keys: true, //  Enable keyboard (left, right) arrow shortcuts
			dots: true, //  Display dot navigation
			fluid: true //  Support responsive design. May break non-responsive designs
		});
		var slides = jQuery('.mob-banner'),
			data = unslider.data('unslider');;
		slides.on('swipeleft', function(e) {
			data.prev();
		}).on('swiperight', function(e) {
			data.next();
		});
	};




	$('#login-btn-top').bind('click', function(event, username) {
		loginClickEvent(username)
	});

	function loginClickEvent(username) {
		if ($.cookie('pcbcart_uid') && $.cookie('pcbcart_pwd')) {
			$('.login-form').find('input[name="login"]').val($.cookie('pcbcart_uid'));
			$('.login-form').find('input[name="password"]').val($.cookie('pcbcart_pwd'));
		}

		if(username) {
			$('.login-form').find('input[name="login"]').val(username);
		}
	}

	$('.ads-close').click(function(event) {
		//$('.pcbhead-ads').fadeOut(300)
		$('.pcbhead-ads').slideUp(300)
	});
	if ($('.slider_bg').length > 0) {
		holidaySlider();
		$('#holiday_box').show();
		if (!$.cookie('pcbcartholidayBanner')) {
			$('#holida_banner_small').trigger('click');
		};
	};
	if ($('.shop-process').length > 0) {
		$('.shop-process').find('li:first').addClass('left-half-radius');
		$('.shop-process').find('li:last').addClass('left-right-radius');
  };
  



	$('.validate_hidden').validationEngine('attach', {
		showPrompts: false,
		scroll: false,
		validateNonVisibleFields: true
	});
	$('#quotion-validate,#ls-form,#quotion-validate-pro,.validate_form').validationEngine('attach', {
		showPrompts: false,
		scroll: false,
		addFailureCssClassToField: 'border-red',
		onFieldFailure: false
	});
	$('#app-form').validationEngine('attach', {
		showPrompts: false,
		scroll: false,
		addFailureCssClassToField: 'option-error',
		focusFirstField: false
  });
});
$('#reg-form,#form-login,#rePwd-form').find('input').bind('blur',function(e){
  let psdex = /^[0-9a-zA-Z]{6,18}$/
  let emlex = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
  e.stopPropagation()
  if($(this).val()==''){
    $(this).parent().find('.reg-error-alert,.login-error-alert,.recover-error-alert').fadeIn()
  }else{
    if($(this).attr('type')=='password'){
      if(psdex.test($(this).val())){
        $(this).parent().find('.reg-error-alert,.login-error-alert,.recover-error-alert').fadeOut()
      }else{
        $(this).parent().find('.reg-error-alert,.login-error-alert,.recover-error-alert').fadeIn()
        $(this).parent().find('.reg-error-alert,.login-error-alert,.recover-error-alert').text('Please enter 6-18 digits password')
      }
    }
    if($(this).attr('type')=='email'){
      if(emlex.test($(this).val())){
        $(this).parent().find('.reg-error-alert,.login-error-alert,.recover-error-alert').fadeOut()
      }else{
        $(this).parent().find('.reg-error-alert').fadeIn()
        $(this).parent().find('.reg-error-alert,.login-error-alert,.recover-error-alert').text('Incorrect mailbox format')
      }
    }
  }
})


$('input[name="password2"]').on('blur',function(){


  let p1 = $('input[name="password1"]').val()
  let p2 = $('input[name="password2"]').val()
  if(!p2){
    $('#pwd2').find('.error-alert').fadeOut()
  }else{
    if(p1 != p2){
      $('#pwd2').find('.error-alert').text('Two passwords are different').fadeIn()
    }else{
      $('input[name="password2"]').removeClass('border-red')
      $('#pwd2').find('.error-alert').text('Two passwords are different').fadeOut()
    }
  }
})


var msg = {
		//100100
		success: 'Thank you for your Subscribing!<br/>' +
			'Please check the confirming email in your inbox.',
		//100101
		subscribed: 'You have successfully subscribed to our newsletters! ',
		//100102
		times: "Sorry, the discount has been expired.<br/> " +
			"It's only available before Dec 31th, 2015.<br/>" +
			"If had any problem, please contact us at sales@pcbcart.com",
		//100103
		unright: 'Access deny!',
		//100104
		subscribeSuc: 'Thank you for your subscibing!',
		//100105
		subscribeSuced: 'You have successfully subscribed to our newsletters! ',
		//100106
		errorMail: 'Error Mail',
		//ajax fail
		emptyMail: 'Email address can not be empty',
		serviceError: 'Sorry,the service is not working, please try again later.'
	}
	// mob fuc
function MediaScreenRes() {
	var dpr, rem, scale;
	var docEl = document.documentElement;
	var fontEl = document.createElement('style');
	var metaEl = document.querySelector('meta[name="viewport"]');

	scale = 1 / dpr;
	dpr = window.devicePixelRatio || 1;
	rem = docEl.clientWidth * dpr / 10;

	metaEl.setAttribute('content', 'width=device-width, initial-scale=' + scale + ';user-scalable=no');
	docEl.setAttribute('data-dpr', dpr);
	docEl.firstElementChild.appendChild(fontEl);
	fontEl.innerHtml = 'html{font-size: ' + rem + 'px !important}';
}

function mobFuc() {
	//$('#svg').html( String(window.devicePixelRatio) +''+ String(window.screen.width) + String(document.body.clientWidth))
	var $title = Zepto('.mob-nav').find('h4');
	var $mobMenuBtn = Zepto('.menu-btn');
	var $mobMenuNav = Zepto('.mob-nav');
	var $body = Zepto('body');
	$mobMenuBtn.tap(function(event) {
		if ($mobMenuNav.css('display') != 'block') {
			$(this).find('span').addClass('test-ani');
			$('.mob-nav').fadeIn();
		} else {
			$('.mob-nav').fadeOut();
		};

	});
	$(window).scroll(function(event) {
		$('.mob-nav').fadeOut();
	});
	$title.tap(function(event) {
		var $t = $(this).find('span.glyphicon');
		var $c = $(this).siblings('ul');
		if ($c.css('display') != 'block') {
			$t.attr('class', 'glyphicon glyphicon-menu-down');
			$c.slideDown('fast');
		} else {
			$t.attr('class', 'glyphicon glyphicon-menu-right');
			$c.slideUp('fast');
		};
	})

	$mobMenuNav.tap(function(event) {
		if ($(event.target).hasClass('mob-nav')) {
			$(this).fadeOut();
		};
	})
}

function mouseCaptureSize() {
	var $a = $('.first-nav');
	if ($a.length >0) {
		$a.each(function(index, el) {
			var w = $(this).outerWidth();
			$(this).css('max-width', w+1);
		});
	}
}
function DropNav(container) {
	var $container = $(container);

	$container.hover(function() {
		var $second = $(this).find('.second-nav');
		$second.show();
		var $quote = $(this).find('.quote-nav');
    $quote.css('display','flex');
    $(this).find('.first-nav').css("color","#00936d")
	}, function() {
		var $second = $(this).find('.second-nav');
    $second.hide();
    var $quote = $(this).find('.quote-nav');
    $quote.hide();
    $(this).find('.first-nav').css("color","#474747")
	});
	$('.user-staff').hover(function() {
		var $second = $(this).find('.user-list-box');
		$second.show();
	}, function() {
		var $second = $(this).find('.user-list-box');
		$second.hide();
	});
  
	$('.drop-nav-title').hover(function() {
		var $third = $(this).find('.third-nav');
		$third.show();
	}, function() {
		var $third = $(this).find('.third-nav');
		$third.hide();
	});
  

}

function goTop() {
	$(".scroll").click(function(event) {
		event.preventDefault();
		$('html,body').animate({
			scrollTop: $(this.hash).offset().top
		}, 1200);
	});

	
	$('.cancle').click(function() {
		$(this).parents('.reveal-modal').find('a.close-reveal-modal').trigger('click')
	});
}

function cartShow() {

	$('.cart-ui-target').parent().mouseenter(function() {
		$('#cart').css('display', 'block');
	});
	$('.cart-ui-target').parent().mouseleave(function() {
		$('#cart').delay('2000').css('display', 'none');
	})
	$('#cart').mouseover(function() {
		$(this).css('display', 'block')
		$(this).mouseleave(function() {
			$(this).css('display', 'none');
		})
	});
}

function bannerSlider() {
	var targetH = $('.da-slider');
	var oldH = targetH.height();
	var newH = 500;

	$('.da-dots').hide();
	$('.banner-btn').hover(function() {
		$(this).children('.arrow-down').addClass('arrow-green');
		$(this).children('table').fadeIn('slow');
		targetH.stop().animate({
			'height': newH
		}, 'slow', 'easeInOutQuint');
	}, function() {
		$(this).children('.arrow-down').removeClass('arrow-green');
		$(this).children('table').fadeOut('fast');
		targetH.stop().animate({
			'height': oldH
		}, 'slow', 'easeInOutExpo');
	});
}

function cuntNav() {
	var quot = $('#pay_btn');
	if (quot.length > 0) {
		$('.h_menu').find('li').eq(2).addClass('active').siblings('li').removeClass('active');
	};
}

function round2(number, v){    
    var vv = Math.pow(10, v);  
    return Math.round(number * vv)/ vv;  
}   

function dressBlock() {
	var box = $('.address_item');
	box.live('click', function(event) {
		$(this).addClass('grid3_box1_hover');
		$(this).siblings().removeClass('grid3_box1_hover');
	});
}

function cartInfoSlide() {
	var oldH = '47px';
	var newH = '153px';
	var clickBtn = $('.icon-info-arrow');
	var deleteBtn = $('.icon-delete');

	function bindToggle() {
		clickBtn.live('click', function() {
			$(this).toggle(function(i) {
					$(this).addClass('arrow-up');
					$(this).parents('.cart-box').css('height', 'auto');
				},
				function(i) {
					$(this).removeClass('arrow-up');
					$(this).parents('.cart-box').css('height', oldH);
				}
			);
			$(this).trigger('click');
		});
	}
	bindToggle();
}

function cartEmp() {
	var empBox = $('.cart-emp');
	var cartBox = $('.new-cart-list');
	if (cartBox.length == 0) {
		empBox.fadeIn();
		$('.new-cart-main-head').fadeOut();
		$('#flow_bottoms').fadeOut();
	};
}

function pcbTabs1List() {
	$(".slideTxtBox").slide(); //Tabs切换
}

function ajaxFunc() {
	var pcb = {};
	pcb.ajax = function() {
		var user = {};
		user.login = {};
		user.login.btn = $('#login-box-btn');
		user.login.url = '/user/login';
		$('.login-form').find('input[name="password"]').keypress(function(event) {
			var keycode = document.all ? event.keyCode : event.which;
			if (keycode == 13) {
				user.login.btn.trigger('click');
			}
		});
    user.login.btn.bind('click', function(event) { /******************登陆ajax********************/
      $('#form-login').find('p').hide(),
			user.login.uid = $(this).parents('form').find('input[name="login"]').val();
			user.login.password = $(this).parents('form').find('input[name="password"]').val();
			user.login.data = {
				login: user.login.uid,
				password: user.login.password
			};
			user.ajax(
				'POST',
				user.login.data,
				user.login.url,
				user.login.sucFuc,
				user.login.failFuc
			);
			user.loading.showd('#login-txt', '#login-box-btn', '.loading');
		});
		user.reg = {};
		user.reg.btn = $('#reg-btn');
		user.reg.box = $('#reg-form');
		user.reg.url_mail = '/user/apiCheckUsername';
		user.reg.url = '/user/register';
		user.reg.mail = $('#reg_username');
		user.reg.mail.bind('blur', function(event) { /******************用户注册邮箱验证Ajax********************/
			var target = $('#reg_username').validationEngine('validate');
			var data = {
				username: $(this).val()
			};
			if (target == !true) {
				user.ajax(
					'GET',
					data,
					user.reg.url_mail,
					regMailFuc,
					user.reg.mail.failFuc
				);
			} else{
        return false;
      } 
		});

		function regMailFuc(result) {
			if (result.status) {
				$('#reg-mail-alert').css({
					'color': '#1BCBFF',
				}).html('The username is OK!').stop().fadeIn('800').delay(2500).fadeOut('400');
			}
		};

		function regUser(result) {
			user.loading.hided(
				'#reg-txt', '#reg-btn',
				'.loading', '#00936d',
				'Success!',
				'0',
				'1'
      ); /*注册成功提示*/
      var data = result
      $('.user-email').text(data.data.login)
      if ($.cookie('PCBCART_AJAX_LOGIN_NAME')) {
        $.cookie('PCBCART_AJAX_LOGIN_NAME', '', {
          path: '/',
          expires: -1
        });
        user.login.sucFuc(data)
			}else{
        user.login.sucFuc(data)
      }
      
		};
    user.reg.btn.bind('click', function(){
      return userRegister()
    });
    function userRegister(event) { /******************注册ajax事件********************/
			var target = user.reg.box.validationEngine('validate');
			var login = user.reg.box.find('input[name="username"]').val();
			var password = user.reg.box.find('input[name="reg-password"]').val();
      var checkTrue = user.reg.box.find('input[type="checkbox"]').is(':checked')
			var billing_country = user.reg.box.find('#reg-contry').find('option:selected').text();
			var data = user.reg.box.serialize();
			if (target == true &&checkTrue) {
				user.ajax(
					'POST',
					data,
					user.reg.url,
					regUser,
					user.reg.failFuc
				);
        user.loading.showd('#reg-txt', '#reg-btn', '.loading')
				user.reg.btn.unbind('click');
			} else{
        return false;
      } 
    }
		user.ajax = function(post, data, url, sucFuc, failFuc) {
			$.ajax({
					url: url,
					type: post,
					dataType: 'json',
					data: data
				})
				.done(function(result) {
					if (result.status) {
						if ($('#assembly-mail-input').length > 0 && $('#assembly-mail-input').val().trim() == '') {
							$('#assembly-mail-input').val(result.data.login);
						};
						sucFuc(result);
					} else {
						failFuc();
					};
				})
				.fail(function(err) {
					allAjaxFuc(err);
				});
		}
		user.login.sucFuc = function(result) {
			WINDOW_USER_INFO = result.data;

			$.cookie('pcbcart_uid', user.login.uid);
			$.cookie('pcbcart_pwd', user.login.password);
			$.cookie('pcbcart_total', result.data.cart_number);

			// live chat ui触发
			// 未发送ping时 打开了chatlogin弹层  然后进行登录 刷新弹层窗口
			if ($('#chat-app-trigger-btn').length > 0 && $('.chat-login-container').length > 0 && !localStorage.getItem('PCBCART_LIVE_CHAT')) {
				$('#chat-app-trigger-btn').trigger('click')
				setTimeout(function() {
					$('#chat-app-trigger-btn').trigger('click')
				}, 500)
			}

			if (!$.cookie('PCBCART_AJAX_LOGIN_NAME')) {
				$.cookie('PCBCART_AJAX_LOGIN_NAME', user.login.uid, {
					path: '/',
					expires: 7
				});
			}

			var $returnUrlIpt = $('input[name="returnUrl"]');
			var org_unit = result.data.dimension;
			var org_crunt = result.data.currency;
			var uid = result.data.firstname + '&nbsp;' + result.data.lastname;
			if (result.data.firstname == '' && result.data.lastname == '') {
				var uid = 'Welcome!';
			} else {
				var uid = result.data.firstname + '&nbsp;' + result.data.lastname;
			};
			var loginStatus = $('#loginStatus').val();

			$.ajax({
					url: '/cart/getCartInfo',
					type: 'GET',
					dataType: 'json'
				})
				.done(function(data) {
					var p = $('#app-form');
					if (data.status) {
						var total = data.data.total,
              itemCount = data.data.itemsCount;
              if (itemCount>0) {
                $('#shop-total').show().html(itemCount);
              }else{
                $('#shop-total').hide().html("")
              }
          };  
          
					// 登陆成功后 跳转到购物车
					var local_href = location.href.split('.com/');
					if (local_href[1].indexOf('cart.php?target=login') > -1) {
						setTimeout(function() {
							location.href = "/cart/index.html";
						}, 2000);

					} else if (local_href[1].indexOf('quote') == 0 || local_href[1].indexOf('quote/prototype-pcb') == 0) {
						var unit = p.find('input[name="product_options[PCB_DIMENSION_UNIT]"]').val();
						var money_unit = p.find('input[name="product_options[PCB_CURRENCY]"]').val();

						if (unit != org_unit) {
							$('#kto_address_link').trigger('click');
							$('#kto').click(function(event) {
								location.href = "//www.pcbcart.com/quote";
							});
						} else if (money_unit != org_crunt) {
							p.find('input[name="product_options[PCB_CURRENCY]"]').val(org_crunt);
							$('#pay_btn').trigger('click')
						} else {
							$('#pay_btn').trigger('click')
						};
					};
				})
				.fail(function(err) {
					allAjaxFuc(err);
				})

			$('#login-after').show();
			$('#login-before').hide();

			user.loading.hided('#login-txt', '#login-box-btn', '.loading', '#00936d', 'Success!'); /*登陆成功提示*/
			user.login.btn.unbind('click'); /*登陆成功解除登陆按钮绑定事件*/

			if ($returnUrlIpt.length) {
				setTimeout(function(){
					 window.location.href = $returnUrlIpt.val();
				}, 2000)
			}
		};
		user.login.failFuc = function() {
			user.loading.hided(
				'#login-txt',
				'#login-box-btn',
				'.loading',
				'#FF0000',
				'Error!Try again',
        $('#login_tr_alert').children('td').fadeIn(800)/*登陆错误提示*/
      ); 
		};
		user.mask = {
			showd: function(target, speed) {
				$(target).fadeIn('fast');
			},
			hided: function(target, speed) {
				$(target).fadeOut(speed);
			}
		};
		user.reg.mail.sucFuc = function(result) { /*注册用户名是否雷同*/
			if (result.status) {
				$('#reg-mail-alert').css({
					'color': '#1BCBFF',
				}).html('The username is OK!').stop().fadeIn('800').delay(2500).fadeOut('400');
			}
		};
		user.reg.mail.failFuc = function(result) {
			$('#reg-mail-alert').css({
				'color': '#ee0101',
			}).html('The username has been registered!').stop().fadeIn('400').delay(2500).fadeOut('400', function() {
				$('#reg_username').val('');
			});

		};
		user.reg.sucFuc = function(result) {
			user.loading.hided(
				'#reg-txt', '#reg-btn',
				'.loading', '#00936d',
				'Success!',
				'0',
				'1'
			); /*注册成功提示*/
		};
		user.reg.failFuc = function(result) {
			user.loading.hided(
				'#reg-txt','#reg-btn',
				'.loading','#FF0000',
        'Error!Try again'
      ); 
      setTimeout(function(){
        $('#reg-btn').fadeOut('fast', function() {
          $(this).css({
            'backgroundColor': '#00936d',
            'borderColor': '#00936d'
          });
          $('#reg-txt').html('Register');
          $(this).fadeIn('fast');
        });
        user.reg.btn.bind('click', function(){
          return userRegister()
        });
      }, 2000);
		};
		user.loading = { /*用户事件交互事件*/
			showd: function(loginTxt, loginBtn, loadingBox) {
				$(loginTxt).css('display', 'none');
				$(loginBtn).css({
					'backgroundColor': '#E5E5E5'
				});
				$(loadingBox).fadeIn('slow');
			},
			hided: function(loginTxt, loginBtn, loadingBox, color, txt, callback) {
				var logOldTxt = $(loginTxt).html();
				$(loadingBox).fadeOut('fast', function() {
					$(loginBtn).fadeOut('fast', function() {
						$(this).css({
							'backgroundColor': color,
							'borderColor': color
						}).fadeIn('fast');
						$(loginTxt).css('display', 'block').html(txt);
					});
				});
				var relogin = function() {
					$(loginBtn).fadeOut('fast', function() {
						$(this).css({
							'backgroundColor': '#00936d',
							'borderColor': '#00936d'
						});
						$(loginTxt).html('Login');
						$(this).fadeIn('fast');
					});

					$('#login_tr_alert').parents('form').find('input').focus(function(event) {
						$('#login_tr_alert').children('td').fadeOut('fast');
					});
				};
				var loginSuccess = function() {
					if ($('#rePwd-btn').length > 0 && $('#login-box').css('visibility') != 'visible') return;
					user.mask.hided('#login-box,.reveal-modal-bg', '500');
				};
				var regSuccess = function() {
         $('#cgpwSuccess').removeClass('hideTr').siblings().addClass('hideTr')
				};
				var switchNum = arguments.length;
				switch (switchNum) {
					case 5:
						return setTimeout(loginSuccess, 2000);
						break;
					case 6:
						return setTimeout(relogin, 2000);
						break;
					case 7:
						return setTimeout(regSuccess, 2000);
						break;
					default:
						break;
				};
			}
		}
	}
	return pcb.ajax();
}



/*注册验证事件*/
var outTime = '2000';

function preLoadCountry(id) {
	var $select_container = $(id).find('.country_load');
	if ($select_container.length > 0) {
    $.each(countries, function(i) {
      var country = countries[i]['country'],
        country_num = countries[i]['number'],
        country_code = countries[i]['country_code'],
        country_children = countries[i]['data'];
      $select_container.append('<option value=' + country_code + '>' + country + '</option>');

      if (country_num > 0) {
        var select_box = '<div style="display:none"><label>State</label><select class="country_city ' + country_code + '" data-id="' + country_code + '"></select></div>'
        $select_container.parent().after(select_box);
        if ($(id).find('.billing_state').length > 0) {
          var select_box = ' <select style="display:none;width:90%" class="country_city_billing ' + country_code + '" data-id="' + country_code + '"></select>'
          $('.billing_state').after(select_box);
        }
        for (var key in country_children) {
          var option = '<option value=' + key + '>' + country_children[key] + '</option>';
          $('.' + country_code).append(option);
        };

      };
    });
    $select_container.bind('change', function(event) {
      var select_val = $(this).val(),
        country_city = $(id).find('.country_city');
      $.each(country_city, function(i) {
        if (select_val == country_city.eq(i).data('id')) {
          country_city.eq(i).parent().css('display', 'inline-block').find('select').attr('name', 'state');
        } else {
          country_city.eq(i).parent().css('display', 'none').find('select').removeAttr('name');
        };
      });
    });
    if ($(id).find('.billing_state').length > 0) {
      $('select[name="billing_country"]').bind('change', function(event) {
        var select_val = $(this).val(),
          country_city = $('.country_city_billing');
          
        $.each(country_city, function(i) {
          if (select_val == country_city.eq(i).attr('data-id')) {
            $('.billing_state').removeAttr('name');
            country_city.eq(i).css('display', 'inline-block').attr('name', 'billing_state');
          } else {
            country_city.eq(i).css('display', 'none').removeAttr('name');
            $('.billing_state').attr('name', 'billing_state').val('0');
          };
        });
      });
      var or_state = $('.billing_state').val();
      var ops = $('#state_p').find('option');
      $.each(ops, function(i) {
        if (or_state == ops.eq(i).val()) {
          ops.eq(i).parent().val(or_state).show();
        };
      });
    }
  }
}


function billingAddressAjax() {
	var $submit = $('#billing_address_btn'),
		$mainForm = $('#billing_address');
	$('input[name="is_default"]').on('click', function(event) {
		if ($(this).attr('checked') == 'checked') {
			$(this).val('1')
		} else {
			$(this).val('0')
		};
	});

	$submit.click(function(event) {
    if ($mainForm.validationEngine('validate')) {
      $(this).html('<img style="vertical-align: middle;" src="/Public/Home/images/pcb-loading-1.gif">')
			$.ajax({
					url: '/profile/addAddress',
					type: 'POST',
					dataType: 'json',
					data: $mainForm.serialize()
				})
				.done(function(data) {
					if (data.status && data.errorCode == 1000000) {
						$submit.fadeOut('300', function() {
							$(this).html('Success!').fadeIn('300', function() {
								setTimeout('3000', window.location.reload())
							});
						})
					} else if (data.status == false && data.errorCode == 1000003) {
						$submit.fadeOut('300', function() {
							$(this).css('width', '286px').html('The number exceeds the limit!').css('background-color', '#ff0000').fadeIn('300', function() {
								$submit.unbind('click');
							});
						})
					};
				})
				.fail(function() {
					$(this).css('background', '#DB0000').html('Error!');
				})
		};
	});
};

function modifyBillingAddress() {
	var $submit = $('#modify_billing_address_btn'),
		$mainForm = $('#modify_billing_address');
	$('.edit').live('click', function(event) {
    event.stopPropagation();
		var address_id = $(this).parent().parent().attr('address_id') || $(this).parent().attr('address_id'),
    old_consigness = $(this).attr("consignee"),
    old_dress = $(this).attr('address'),
    old_tel = $(this).attr("tel"),
    old_postal_code = $(this).attr('postal_code'),
    old_country = $(this).attr('country_code'),
    old_city = $(this).attr('city'),
    old_fax = $(this).attr('fax'),
    old_company = $(this).attr('company'),
    old_default = $(this).attr('is_default'),
    old_state = $(this).attr('state_code');
		$('#modify_shipping_dress_tirrger').trigger('click');
		$mainForm.find('.address_id').val(address_id);
		$mainForm.find('input[name="consignee"]').val(old_consigness);
		$mainForm.find('input[name="address"]').val(old_dress);
		$mainForm.find('input[name="postal_code"]').val(old_postal_code);
		$mainForm.find('input[name="tel"]').val(old_tel);
		$mainForm.find('input[name="company"]').val(old_company);
		$mainForm.find('input[name="fax"]').val(old_fax);
		$mainForm.find('input[name="city"]').val(old_city);
    $mainForm.find('select[name="country"]').val(old_country);
		if (old_state > 0) {
			$mainForm.find('select.' + old_country).val(old_state);
			$mainForm.find('select.' + old_country).attr('name', 'state');
			$mainForm.find('select.' + old_country).parent().css('display', 'inline-block').siblings('.country_city').css('display', 'none');
		} else if (old_state == 0) {
			$mainForm.find('select.country_city').removeAttr('name');
			$mainForm.find('select.country_city').parent().css('display', 'none');
		}
		$submit.click(function(event) {
			if ($mainForm.validationEngine('validate')) {
				$(this).html('<img style="vertical-align: middle;" src="/Public/Home/images/pcb-loading-1.gif">')
				$.ajax({
						url: '/profile/updateAddress',
						type: 'POST',
						dataType: 'json',
						data: $mainForm.serialize()
					})
					.done(function(data) {
						if (data.status && data.errorCode == 1000000) {
							$submit.fadeOut('300', function() {
								$(this).html('Success!').fadeIn('300', function() {
									$submit.unbind('click');
									setTimeout(outTime, window.location.reload());
								});
							})
						};
					})
					.fail(function() {
						$submit.css('background', '#DB0000').html('Error!');
					})
			};
		});
	});
}

function deletBillingAddress() {
	var $submit = $('#delet_billing_address_btn'),
		$mainForm = $submit.parents('form');
	$('.del').live('click', function(event) {
		var address_id = $(this).parent().parent().attr('address_id') || $(this).parent().attr('address_id');
		$('#delet_shipping_dress_tirrger').trigger('click')
		$mainForm.find('.address_id').val(address_id);
		$submit.click(function(event) {

			$(this).html('<img style="vertical-align: middle;" src="/Public/Home/images/pcb-loading-1.gif">')
			$.ajax({
					url: '/profile/deleteAddress',
					type: 'POST',
					dataType: 'json',
					data: $mainForm.serialize()
				})
				.done(function(data) {
					if (data.status && data.errorCode == 1000000) {
						$submit.fadeOut('300', function() {
							$(this).html('Success!').fadeIn('300', function() {
								$submit.unbind('click');
								setTimeout(outTime, window.location.reload())
							});
						})
					}else if(data.status == false){
            $submit.css('background', '#DB0000').html('Error!');
          };
				})
				.fail(function() {
					$submit.css('background', '#DB0000').html('Error!');
				})
		});
	});
}
function setBillingAddress(){
  $('.setdefault').live('click',function(){
    let address_id = $(this).parent().parent().attr('address_id') 
    $.ajax({
      url: '/profile/setDefaultAddress',
      type: 'POST',
      dataType: 'json',
      data: {
        address_id
      }
    })
    .done(data=>{
      let addhtml='<a class="setdefault" href="javascript:;">Set as Default</a>'
      if(data.status){
        $(this).parent().parent().siblings('div.grid3_box1_active').find('.old_tel').append(addhtml)
        $(this).parent().parent().remove('a.setdefault').addClass('grid3_box1_active').siblings().removeClass('grid3_box1_active')
        $(this).remove()
      } 
    })
    .fail(err=>{
      console.log(err)
    })
  })
  $('.set_default').live('click',function(){
    let address_id = $(this).parent().attr('address_id')
    $.ajax({
      url: '/profile/setDefaultAddress',
      type: 'POST',
      dataType: 'json',
      data: {
        address_id
      }
    })
    .done(data=>{
      let addhtml='<span class="set_default sico">Set as Default</span>'
      if(data.status){
        $(this).parent('li').addClass('default_address').siblings().removeClass('default_address').eq(0).find('.set_default').remove()
        $(this).parent('li').siblings().eq(0).append(addhtml)
        $(this).fadeOut(500).text("").parent('li').siblings().find('.set_default').text('Set as Default')
      } 
    })
    .fail(err=>{
      console.log(err)
    })
  })
}
function allAjaxFuc(err) {
	if (err.readyState === 0 && err.responseText === '') return;
	// if (confirm('The network is not good!Do you want to refresh pages?')) {
	// 	window.location.reload();
	// };
}

function pageAutoLogin() {
	$('#logout').click(function(event) {
		$.cookie('PCBCART_AJAX_LOGIN_NAME', '', {
			path: '/',
			expires: -1
		});
	});
	if ($.cookie('PCBCART_AJAX_LOGIN_NAME')) {
		$('#login-after').show();
		$('#login-before').hide();
	}
	$.ajax({
		url: '/user/getContextUserInfo',
		type: 'GET',
		dataType: 'json'
	})
	.done(function(data) {
		CHAT_APP_INIT = true
		track_online_user()		
		if (data.status && data.data) {
			WINDOW_USER_INFO = data.data;
		}
		if (data.status) {
			$.cookie('PCBCART_AJAX_LOGIN_NAME', data.data.login, {
				path: '/',
				expires: 7
			});
			WINDOW_USER_CURRENCY_UNIT = data.data.currency;
			WINDOW_USER_RATE = data.data.rate;
			WINDOW_USER_CART_NUMBER = data.cartInfo.itemsCount;
		}
		if (data.status && $('#assembly-mail-input').length > 0 && $('#assembly-mail-input').val().trim() == '') {
			var t = data.data.login;
			$('#assembly-mail-input').val(t);
		};
		makeData(data);
	})
	.fail(function(err) {
		allAjaxFuc(err);
	})
};

function makeData(data) {
	var login_status = data.status;
	if (login_status) {
		var cart = {
				item_count: data.cartInfo.itemsCount,
			//	items_list: data.cartInfo.itemsList,
				//total: data.cartInfo.total
			},
			user_data = {
				login: data.data.login,
				firstname: data.data.firstname || 'PCBcart',
				lastname: data.data.lastname || 'user',
				created_time: data.data.created_time
			};

		window.intercomSettings = {
			name: user_data.firstname + user_data.lastname,
			email: user_data.login,
			created_at: user_data.created_time,
			app_id: "p88pbxrk"
		};
		$('#login-after').show();
    $('#login-before').hide();
		if (cart.item_count > 0) {
			$('#shop-total').show().html(cart.item_count);
		} else {
			$('#shop-total').hide().html('');
		};
		$('#cart-item-num,.login-ajax-total-num').html(cart.item_count);
		//$('#login-ajax-total-price').html(cart.total);
		$('#uid').html(user_data.firstname + ' ' + user_data.lastname)
		$('#login-ajax-btn').html('View cart').parents('a.checkout').attr('href', '//www.pcbcart.com/cart.php?target=cart');
	//	var list = '<li style="overflow:hidden">' + cart.items_list.join('</li><li style="overflow:hidden">') + '</li>';
		//$('#login-ajax-list').prepend(list);

	} else {
		$('#login-after').hide();
		$('#login-before').show();
		window.intercomSettings = {
			app_id: "p88pbxrk"
		};
	};

};

function livechart() {
	var w = window;
	var ic = w.Intercom;
	if (typeof ic === "function") {
		ic('reattach_activator');
		ic('update', intercomSettings);
	} else {
		var d = document;
		var i = function() {
			i.c(arguments)
		};
		i.q = [];
		i.c = function(args) {
			i.q.push(args)
		};
		w.Intercom = i;

		function l() {
			var s = d.createElement('script');
			s.type = 'text/javascript';
			s.async = true;
			s.src = 'https://widget.intercom.io/widget/p88pbxrk';
			var x = d.getElementsByTagName('script')[0];
			x.parentNode.insertBefore(s, x);
		}
		if (w.attachEvent) {
			w.attachEvent('onload', l);
		} else {
			w.addEventListener('load', l, false);
		}
	};
};
// 邮箱订阅
function subMail() {
	var $btn = $('.btn-rrs');
	var $form = $btn.parents('form');

	$btn.click(function(event) {
		var datas = $form.serialize();
		var t = $form.validationEngine('validate');
		if(t) {
			$.ajax({
					url: '/subscribe/subscribe',
					type: 'POST',
					dataType: 'json',
					data: datas,
				})
				.done(function(res) {
					var code = res.errorCode;
					var status = res.status;
					var message = res.message;
					var $messageBox = $('#mailModal').find('.message');
					var _link = $('#no_mailModal');

					switch (code) {
						case 100104:
							$messageBox.html(msg.subscribeSuc);
							break;
						case 100105:
							$messageBox.html(msg.subscribeSuced);
							break;
						case 100106:
							$messageBox.html(msg.errorMail);
							break;
						case 100107:
							$messageBox.html(msg.emptyMail);
							break;
						default:
							break;
					}
					$form.find('input[name="mail"]').val('');
					_link.trigger('click');
				})
		};
	});
}
// 订阅邮箱广告弹层
function alertMailFuc() {
	var localUrl = window.location.href;
	var _url = '//www.pcbcart.com/api.php?requestUrl=http://api.pcbcart.com/subscribe';
	var $box = $('.pcb-mailpaper');
	var $form = $('.pcb-mailpaper-form');
	var $btn = $('.pcb-mailpaper-submit');
	var $ico = $('.pcb-mailpaper-ico');
	var $text = $('.pcb-mailpaper-alert').find('p');
	var user_mail = localUrl.split('invite_subscribe_edm&email=')[1];
	var $input = $form.find('input[type="text"]').val(user_mail);

	if (localUrl.indexOf('invite_subscribe_edm') > 0) {
		$box.show();
		showMask();
	} else {
		return false;
	}

	$btn.bind('click', bindFuc);

	function bindFuc() {
		var _data = $form.find('form').serialize();

		$btn.unbind('click');
		$form.hide();
    $ico.addClass('loading').fadeIn();
		$.ajax({
				url: _url,
				type: 'POST',
				dataType: 'json',
				data: _data,
			})
			.done(function(res) {
				callback(res);
			})
			.fail(function(res) {
				$ico.removeClass('loading').addClass('error');
				$text.html(msg.serviceError);
			})

	};

	function callback(res) {
		var code = res.errorCode;

		switch (code) {
			case 100100:
				$ico.removeClass('loading error').addClass('success');
				$text.html(msg.success);
				break;
			case 100101:
				$ico.removeClass('loading success').addClass('error');
				$text.html(msg.subscribed);
				break;
			case 100102:
				$ico.removeClass('loading success').addClass('error');
				$text.html(msg.times);
				break;
			case 100103:
				$ico.removeClass('loading success').addClass('error');
				$text.html(msg.unright);
				break;
			case 100105:
				$ico.removeClass('loading success').addClass('error');
				$text.html(msg.subscribeSuced);
				break;
			default:
				break;
		}
	}
}

// 首页广告功能
function holidaySlider() {
	var $box = $('#holiday_box');
	$('#holida_banner_small').click(function(event) {
		// $(this).fadeOut('slow', function() {
		// 	$(this).siblings('div').fadeIn('slow');
		// });
		$(this).hide();
		$('#holiday_box').animate({
				height: '438px'
			},
			1000, 'easeOutCirc',
			function() {
				timer = setTimeout(aa, 15000)
			});
	});

	function aa() {
		$('.slider_banner').trigger('click')
	}
	$('#holida_banner_small').find('a.banner_close').on('click', function(event) {

		event.preventDefault();
		$box.slideUp('slow');
	});
	$('.slider_banner').click(function(event) {
		clearTimeout(timer);
		$.cookie('pcbcartholidayBanner', 'false');
		$(this).parents('#holiday_box').animate({
				height: '45px'
			},
			500, 'swing',
			function() {
				$(holida_banner_small).css('display', 'block')
			});
	});
}

// checkout makeup the user address 
function makeupUserAddress(res) {
	var data = res.data;
	var address_id = data.address_id;
	var consignee = data.consignee;
	var tel = data.tel;
	var address = data.address;
	var postal_code = data.post_code;
	var city = data.city
	var state = data.state;
	var country = data.country;
	var company = data.company;
	var fax = data.fax;
	var country_code = data.country_code;
	var state_code = data.state_code;
	var is_default = data.is_default;
	var defaultClass = (1) ? 'grid3_box1_hover' : '';

	var html = '<div class="grid1_of_3">'
	'<div class="grid3_box1 ' + defaultClass + '" style="margin-top:14px;" address_id="' + address_id + '">' +
		'<h4 class="old_consigness">' + consignee + '</h4>' +
		'<p class="old_tel">' + tel + '</p>' +
		'<p class="old_address">' + address + '</p>' +
		'<p class="old_postal_code">' + postal_code + '</p>' +
		'<p><font class="old_state">' + state + '</font> <font class="old_country"> ' + country + '</font>' +
		'</p>' +
		'<i class="big-right move"></i>' +
		'<i class="sico del move"></i>' +
		'<i class="sico edit move" address=' + address + ' company="' + company + '" tel="' + tel + '" consignee="' + consignee + '" postal_code="' + postal_code + '" city="' + city + '" fax="' + fax + '" is_default="' + is_default + '" country_code="' + country_code + '" state_code="' + state_code + '"></i>' +
		'</div>' +
		'</div>';

	var addHtml = '<div class="grid1_of_3">'
	'<div class="grid3_box1_add">' +
	'<a href="javascript:viod(0);" data-reveal-id="add_shipping_dress" data-animation="fade"></a>' +
	'</div>' +
	'</div>' +
	'<div class="clear"></div>';
}

// 老订单Notice遮罩
$('#dwj_close,.mask,.bomb-close').click(function(event) {
	oldReorderClose();
	$('.pcb-bomb').fadeOut(300);
});

function oldReorderClose() {
	$('.pcb-dwj').fadeOut(300);
	$('.mask').fadeOut(300);
	$('.pcb-bomb').fadeOut(300);
}

function maskHeight() {
	var $mask = $('.mask');
	var $window = $(window);
	var WINDOW_HEIGHT = $window.height();
	$mask.height(WINDOW_HEIGHT);
	$(window).resize(function() {
		var WINDOW_HEIGHT = $window.height();
		$mask.height(WINDOW_HEIGHT);
	});
}

function removeMask() {
	var $mask = $('.mask');
	$mask.hide();
}

function showMask() {
	var $mask = $('.mask');
	$mask.show();
}

function couponCode() {
	var $text = $('.coupon-alert');
	var $form = $('.coupon-container').find('form');
	var $input = $('.coupon-container').find('input');
	var _total = $('input#pay_amout_alway').val();
	var _data = $input.val();
	var _url = '//api.pcbcart.com/discount/apply?code=' + $.trim(_data) + '&total=' + _total;
  var t = $form.validationEngine('validate');
  disableBtn($('#submit_order_button'));
	if (!t) {
		return
	};
	$.ajax({
			url: _url,
			type: 'GET',
			dataType: 'jsonp'
		})
		.done(function(res) {
			var errorCode = res.errorCode;
			var statusCode = res.status;
			var msg = (res.message == '') ? 'Invalid coupon code' : res.message;
			var textTitle = statusCode ? 'Coupon Applied :' : '';
			var textContent = res.textContent;
		
			if (statusCode) {
				$text.removeClass('orange-color').addClass('green-color');
			} else {
				$text.removeClass('green-color').addClass('orange-color');
			};
			var textContent = msg;
      $text.text('');
			$text.is(':hidden') && $text.show();
			CouponCallback(res,1);
		})
}

function getuserDiscount() {
  var _url = '//api.pcbcart.com/discount/getuserDiscount';
  disableBtn($('#submit_order_button'));
	$.ajax({
			url: _url,
			type: 'GET',
			dataType: 'jsonp'
		})
		.done(function(res) {
			CouponCallback(res);
		})
}

function CouponCallback(res,type) {
	var $box = $('#discount_box,#sub_total_container');
	var $countBox = $('#discount_box_num');
//	var $couponCodeInput = $('#couponCodeInput');
	var $promotionBox = $('#promotion_id');
	var select = '<select class="discount-select"></select>';
	var data = res.data;
	var code = res.errorCode;
	var status = res.status;
	var currency = data.currency || 1;
	var isDoller = currency == 1 ? '$' : 'EUR';

	if (status) {
		var code = res.errorCode;
		var promotionList = data.promotionList;
		var defaultPromotion, defaultRule;

		var list = promotionList[0];
		var description = list.description;
		var code = list.code || '';
		var name = list.name;
		var promotion_id = list.promotion_id;
		var promotion_object = list.promotion_object;
		var rules = list.rule;
		var maxNum = list.max;

		//$couponCodeInput.val(code);
		$promotionBox.attr({
			'data-cur': currency,
			'data-cur-unit': isDoller,
			'data-max': maxNum,
			'data-object': promotion_object,
		});

		defaultPromotion = promotion_id;
		//$countBox.html(name);
		$countBox.html('');
		$promotionBox.attr('data-rule', rules);
		$promotionBox.val(defaultPromotion);

		$('.chose_shipping_method').find('input[type="radio"]:checked').trigger('click');
		$box.show();
	} else {
		$box.hide();
		$countBox.empty();
		$promotionBox.attr({
			'data-rule': 'n*1',
			'data-cur': currency,
			'data-cur-unit': isDoller,
			'data-max': '999999999999999',
			'data-object': '0',
		});
    $promotionBox.val('0');
    if(type == 1){
      $('.chose_shipping_method').find('input[type="radio"]:checked').trigger('click');
    }
    activeBtn();
	};
}

function strToJson(str) {
	return JSON.parse(str);
}

function shippingRule(num, rule) {
	var n = num;
	var result = eval(rule)
	return result;
}
// checkout makeup the user address 


(function($) {
	//alert(navigator.userAgent,navigator.appName)
	var name = navigator.appName;
	var a1 = navigator.userAgent;
	var yesIE = a1.search(/Trident/i);
	var yesEdeg = a1.search(/Edge/i);
	var flag = (yesIE > 0) ? true : false;

	if (yesIE === -1 && yesEdeg === -1) {
		if (a1.indexOf("Safari") < 0 || a1.indexOf("Version") < 0) {
			$('.sub_btn').remove();
		};
	}

	$.fn.ethanUpload = function(options) {
		var defaults = {
			author: 'ethan',
			url: "/checkout/updateFile",
			name: "download",
			uploadBtn: "",
			flag: true,
			datas: ['cart_id'],
		};
		var ops = $.extend(defaults, options);

		$(this).unbind('click');
		if ($(this).siblings('.sub_btn').length > 0) {
			var hide_file_btn = '<form  method="POST" class="validate_hidden form_' + ops.author + '"><input type="file" class="validate[required] ' + ops.author + '" value=""' + 'name=' + ops.name + ' class=' + ops.author + ' style="width:100%;height:24px;"/></form>' //creat input.file btn.
			$(this).after(hide_file_btn); //append input.file btn.

			var sub_form = $(this).siblings('form');
			var $real_event_o = sub_form.find('input[type="file"]');
			$real_event_o.change(function(event) {
				var _this = $(this);
				if ($(this).val() != '') {
					sub_form.find('input[type="hidden"]').remove();
					$.each(defaults.datas, function(i) {
						var val = _this.parents('form').siblings('input.' + defaults.datas[i] + '').val();
						sub_form.append('<input type="hidden" name="' + defaults.datas[i] + '" value="' + val + '" />');
					});
					var the_form = $(this).parent();
					var $theBtn = $(this).parent().siblings('.up-btn');
					$('#submit_order_button').addClass('disabled')
					the_form.ajaxSubmit({
						url: defaults.url,
						type: 'POST',
						dataType: 'json',
						success: function(data) {
							var txt = data ? data.data.filename : 'success!';
							$theBtn.html(txt).css({
								background: '#00936d',
								borderColor: '#00936d',
								color: '#fff'
							});
							$('#submit_order_button').removeClass('disabled')
						}
					});

				}
			});
		} else {
			var hide_file_btn = '<form method="POST" class="validate_hidden form_' + ops.author + '" style="display:none">' +
				'<input type="file" class="validate[required] ' + ops.author + '" value="" name=' + ops.name + ' class=' + ops.author + '/>' +
				'</form>';
			$(this).after(hide_file_btn); //append input.file btn.
			$(this).on('click', function(event) {
				var $real_event = $(this).siblings('form').children('input[type="file"]');
				var sub_form = $(this).siblings('form');
        var $theBtn = $(this);
        
        sub_form.find('input[type="hidden"]').remove();
				$.each(defaults.datas, function(i) {
					var val = $theBtn.siblings('input.' + defaults.datas[i] + '').val();
					sub_form.append('<input type="hidden" name="' + defaults.datas[i] + '" value="' + val + '" />');
				});
				$real_event.trigger('click'); // trigger input.file click events.
				$real_event.unbind('change');
				$real_event.change(function(event) {
					if ($(this).val() != '') {
						var _this = $(this);
						var $form = _this.parent('form');
						$('#submit_order_button').addClass('disabled')
						$theBtn.fadeOut('fast', function() {
							$(this).html('Uploading..').css({
								background: '#ff8144',
								borderColor: '#ff8144',
								color: '#fff'
							}).fadeIn('fast', function() {
								$form.ajaxSubmit({
									url: defaults.url,
									type: 'POST',
									dataType: 'json',
									success: function(data) {
										$theBtn.fadeOut(300, function() {
											$(this).html(data.info).css({
												background: '#00936d',
												borderColor: '#00936d',
												color: '#fff'
											}).fadeIn('400')
											$('#submit_order_button').removeClass('disabled')
										});
									}
								});
							});
						});
					};
				});
			});
		}
	}
})(jQuery);

function clsosUserAds() {
	var cookieName = $('.notice-ads-container').data('name');
	var t = cookieName ? $.cookie(cookieName) : null;
	var $btn = $('.user-close');
	var $box = $('.notice-ads-container');
	if (!t) {
		$box.show();
	} else {
		$box.hide();
	};
	$btn.click(function(event) {
		$box.hide();
		$.cookie(cookieName, 'true', {
			path: '/',
			expires: 22
		});
	});
}



function userAction() {
	var
		$recordBox = $('#PCB_USER_PLAT_INFO'),
		agent = navigator.userAgent,
		plat = navigator.platform,
		Ary = agent + ' ' + plat + '|',
		$container = $('#app-box'),
		$ipt = $container.find('input[type="text"]'),
		$sel = $container.find('li[data-value]');
	$ipt.blur(function() {
		var v = $(this).val();
		var name = $(this).attr('name');
		var res = '' + name + ':' + v + ' | ';
		Ary += res;
		$recordBox.val(Ary);
	})
	$sel.click(function() {
		var $p = $(this).parent().siblings('input[type="hidden"]');
		var v = $(this).attr('data-value');
		var name = $p.attr('name');
		var res = '' + name + ':' + v + ' | ';
		Ary += res;
		$recordBox.val(Ary);
	})
}

function userMessageActive(){
	var $messageCycle = $('.message-cycle'),
		unread;

	$.ajax({
		url: '//api.pcbcart.com/ticket/notify',
		type: 'GET',
		dataType: 'jsonp'
	})
	.done(function(data) {
		unread = data.data.unread;
		if (unread > 0) {
			$messageCycle.text(data.data.unread).show();
		}else {
			$messageCycle.text(0).hide();
		}
		
	})
	.fail(function(err) {
		console.log(err);
	})
}

function autoCopyrightPosition(){
	var html_h = $('html').height();
	var window_h = $(window).height();
	if (window_h > html_h) {
		$('#footer').css({
			position: 'fixed',
			bottom: '0',
			width: '100%'
		});
	}else {
		$('#footer').removeAttr('style');
	}
}

function pushMessageEvent(){
	var $main = $('#pushMessage')
	var $pushMessage = $('.pushMessage')
	var $contentBox = $('.pushMessageBox')
	var $contentContainer = $('.pushMessageBoxContentMain')
	var $content = $('.pushMessageBoxContentMain div')
	var $title = $('.pushMessageBoxTitleMain')
	var $smallTitle = $('.pushMessageBoxTitleSmall')
	var $messageClose = $('.pushMessageCloseBox')
	var serverData = null

	$smallTitle.text('From PCBCart')
	showPushMessage()

	$contentBox.click(function(event) {
		if ($pushMessage.hasClass('user_click__open')) return 
		$pushMessage.addClass('user_click__open')
		plusOpenTimes()
	});

	$messageClose.click(function(event) {
		var MESSAGE_STATUS = $pushMessage.hasClass('user_click__open')
		if (MESSAGE_STATUS) {
			// set message md5 cookies
			$.cookie('PCBCART_PUSH_MESSAGE_' + serverData.id, serverData.md5)
		}
		$('#pushMessage').remove()
	});

	function showPushMessage() {
		var seconds = 2000
		var data
		$.get('//api.pcbcart.com/pushMessage', function(res) {
			if (!res.status) {
				console.log('push message module init failed...')
				return
			}
			data = res.data
			serverData = data
			if (data.hasOwnProperty('conditions') && data.conditions.length > 0) {
				$.each(data.conditions, function(index, condition) {
					if (condition.condition_name === 'seconds') {
						seconds = condition.value1 * 1000
					}
				});
			} else {
				return
			}
			var OLD_MD5_VERSION = $.cookie('PCBCART_PUSH_MESSAGE_' + data.id)
			if (OLD_MD5_VERSION === data.md5) return
			$title.html('')
			$content.html(data.content)
			if (supportCss3('line-clamp')) $contentContainer.addClass('support_line_clamp')
			if ($contentContainer.height() < 30) $contentContainer.addClass('no_ellipis')
			setTimeout(function() {
				$main.addClass('window_init__open')
				pushShowTimes()
			}, seconds)
		});
	}

	function pushShowTimes() {
		$.get('//api.pcbcart.com/pushMessage/plusShowTimes', {id: serverData.id});
	}
	function plusOpenTimes() {
		$.get('//api.pcbcart.com/pushMessage/plusOpenTimes', {id: serverData.id});
	}
	function plusClickTimes() {
		$.get('//api.pcbcart.com/pushMessage/plusClickTimes', {id: serverData.id});
	}
}
/** 
    * 判断浏览器是否支持某一个CSS3属性 
    * @param {String} 属性名称 
    * @return {Boolean} true/false 
*/  
       
function supportCss3(style) {
	var prefix = ['webkit', 'moz', 'ms', 'o'],
		i,
		humpString = [],
		htmlStyle = document.documentElement.style,
		_toHumb = function(string) {
			return string.replace(/-(\w)/g, function($0, $1) {
				return $1.toUpperCase()
			})
		}

	for (i in prefix)
		humpString.push(_toHumb(prefix[i] + '-' + style))

	humpString.push(_toHumb(style))

	for (i in humpString)
		if (humpString[i] in htmlStyle) return true

	return false
}

/* 在线用户track*/
function track_online_user() {
	console.log('start')
	var APP_TRACK_ID = 'app_track_id'
	var track_id = $.cookie(APP_TRACK_ID)
	if (!track_id) {
		track_id = randomString()
		$.cookie(APP_TRACK_ID, track_id, { expires: 99999 })
	}
	var obj = {
		screen: `${window.screen.width || 'unknow'} * ${window.screen.height || 'unknow'}`,
		language: window.navigator.language,
		referrer: document.referrer,
		cookie: track_id,
		event: 'pv',
		ce_url: window.location.pathname,
		ce_title: document.title,
		ce_domain: window.location.host,
		ce_uri: window.location.href,
	}

	function fn() {
		if (WINDOW_USER_INFO) {
			obj.user_id = WINDOW_USER_INFO.user_id
		}
		// $.get('//api.pcbcart.com/track/ping', obj, function(data) {
		// 	setTimeout(() =>  fn(), 8 * 1000)
		// })
	}
	fn()
}

function randomString(len) {
　　len = len || 18;
　　var $chars = 'ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678'
　　var maxPos = $chars.length
　　var pwd = ''
　　for (var i = 0; i < len; i++) {
　　　　pwd += $chars.charAt(Math.floor(Math.random() * maxPos))
　　}
　　return pwd
}
