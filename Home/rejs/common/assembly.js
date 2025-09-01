// $(function(){
// 	getList();
// 	pcbTabsList();
// 	validate();
// 	assemblySelect();
// 	submit();
// })
// function getList(){
// 	var 
// 		$mainForm = $('#assembly-quote'),
// 		$table = $('.assembly-table').find('table'),
// 		$tableHead = $table.find('thead tr'),
// 		$tableBody = $table.find('tbody'),
// 		$btn = $mainForm.find('.sumbit-btn').children('a'),
// 		$ui = $('.ui-loading-big'),
// 		$box = $('.show-box');

// 	$btn.click(function(event) {
// 		var t = $mainForm.validationEngine('validate');
// 		if (!t) return false;
// 		$("html,body").animate({scrollTop: $(".sumbit-btn").offset().top-200}, 600);
// 		resetUploadUI();
// 		assemblyAjaxQuote();
// 	});
// 	function assemblyAjaxQuote(){
// 		$box.fadeOut(200, function(){
// 			$ui.fadeIn(600, function(){
// 				$.ajax({
// 					url: 'http://www.pcbcart.com/api.php?requestUrl=http://api.pcbcart.com/assemblyQuote',
// 					type: 'POST',
// 					dataType : 'json',
// 					data: $mainForm.serialize()
// 				})
// 				.done(function(res) {
// 					var 
// 						html = callDone(res),
// 						tr = '';

// 					$tableHead.html(html.heads);
// 					$.each(html.body, function(index, val) {
// 						tr += html.body[index];
// 					});
// 					$tableBody.html(tr);
// 					$ui.fadeOut(400, function(){
// 						$box.fadeIn(800);
// 					});
// 				})
// 				.fail(function(err) {
// 					console.log(err);
// 				})
// 			});
// 		});

		
// 	}
// 	function callDone(res){
// 		var 
// 			status = res.status,
// 			quote_id = res.data.quote_id,
// 			head = '<th width="20%">Quantity</th>',
// 			trs = [];
// 		if (!status) return false;
// 		var 
// 			leadtimes = res.data.lead_time_list,
// 			matrix = res.data.priceMatrix;

// 		$('#assembly-upload-form').find('input[name="quote_id"]').val(quote_id);

// 		$.each(leadtimes, function(index, val) {
// 			head += '<th width="40%">Unit Price</th>';
// 			head += '<th width="40%">Total</th>';
// 		});
// 		for (var key in matrix) {
// 			var tr = '<td>'+key+'</td>';
// 			$.each(matrix[key], function(index, val) {
// 				var price = matrix[key][index].price.split(' ')[1];
// 				var crunrcy = matrix[key][index].price.split(' ')[0];
// 				tr += '<td>'+crunrcy + ' ' + price +'</td>';
// 				tr += '<td>'+crunrcy + ' ' + (price * key).toFixed(2) +'</td>';
// 			});
// 			tr = '<tr>'+tr+'</tr>';
// 			trs.push(tr);
// 		}

// 		return {
// 			heads : head,
// 			body : trs
// 		}
// 	}
// }
// function pcbTabsList(){
// 	var target = $('.pcb-prompt');//问号提示控件
// 	target.hover(function() {
// 		$(this).addClass('pcb-prompt-hover');
// 	}, function() {
// 		$(this).removeClass('pcb-prompt-hover');
// 	});

// 	target.poshytip({
// 		className: 'tip-twitter',
// 		showTimeout: 1,
// 		alignTo: 'target',
// 		alignX: 'center',
// 		offsetY: 5,
// 		allowTipHover: false,
// 		fade: false,
// 		slide: false
// 	});
// };
// function validate(){
// 	$('.validate_forms').validationEngine('attach', {
// 		showPrompts: false, 
// 		scroll: false, 
// 		addFailureCssClassToField: 'border-red',
// 		focusFirstField: false,
// 		validationEventTrigger : 'keyup'
// 	});
// 	$('#assembly-upload-form').validationEngine('attach', {
// 		showPrompts: false, 
// 		scroll: false, 
// 		addFailureCssClassToField: '',
// 		focusFirstField: false,
// 		validationEventTrigger : 'blur',
// 		validateNonVisibleFields:true
// 	});

// 	var $quantity = $('input[name="product_options[PCB_QUANTITY][]"]');
// 	var $smd = $('input[name="product_options[PCB_ASSEMBLY_SMD_PARTS]"]');
// 	var $th = $('input[name="product_options[PCB_ASSEMBLY_TH_PARTS]"]');
// 	var $bql = $('input[name="product_options[PCB_ASSEMBLY_BGALCC_PARTS]"]');
// 	var $line = $('input[name="product_options[PCB_ASSEMBLY_BOM_LINES]"]');
// 	var $mail = $('input#assembly-mail-input');
// 	$mail.blur(function(event) {
// 		var t = $(this).validationEngine('validate');

// 		if (t) {
// 			$(this).addClass('border-red').siblings('em').show();
// 		}else{
// 			$(this).removeClass('border-red').siblings('em').hide();
// 		};

// 	});
// 	$quantity.keyup(function(event) {
// 		var qv = quantityVal();
// 		if (qv.t && qv.f) {
// 			$quantity.eq(0).attr('class', 'validate[custom[integer],min[1]');
// 			$quantity.eq(0).parent().siblings('em').show();
// 		}else if(qv.t && !qv.f) {
// 			$quantity.eq(0).attr('class', 'validate[custom[integer],min[1]');
// 			$quantity.eq(0).parent().siblings('em').hide();
// 		}else if (qv.f){
// 			$quantity.eq(0).attr('class', 'validate[required], custom[integer],min[1]');
// 			$quantity.eq(0).parent().siblings('em').show();
// 		}else{
// 			$quantity.eq(0).parent().siblings('em').show();
// 			$quantity.eq(0).parent().siblings('em').show();
// 		}
// 	});
// 	$line.keyup(function(event) {
// 		if ($(this).val() < 1) {
// 			$(this).siblings('em').show();
// 		}else{
// 			$(this).siblings('em').hide();
// 		};
// 	});
// 	notZero($smd)
// 	notZero($th)
// 	notZero($bql)
// 	function notZero(ele){
// 		ele.keyup(function(event) {
// 			if(parseFloat($smd.val()) == 0 && parseFloat($th.val()) == 0 && parseFloat($bql.val()) == 0) {
// 				$('#assembly-quote').find('em').hide();
// 				ele.siblings('em').show();
// 				ele.attr('class', 'validate[required, custom[integer],min[1]]')
// 				if (ele == $smd) {
// 					$th.attr('class', 'validate[required, custom[integer],min[0]]');
// 					$bql.attr('class', 'validate[required, custom[integer],min[0]]');
// 				};
// 				if (ele == $th) {
// 					$smd.attr('class', 'validate[required, custom[integer],min[0]]');
// 					$bql.attr('class', 'validate[required, custom[integer],min[0]]');
// 				};
// 				if (ele == $bql) {
// 					$smd.attr('class', 'validate[required, custom[integer],min[0]]');
// 					$th.attr('class', 'validate[required, custom[integer],min[0]]');
// 				};
// 			}else{
// 				$smd.attr('class', 'validate[required, custom[integer],min[0]]');
// 				$th.attr('class', 'validate[required, custom[integer],min[0]]');
// 				$bql.attr('class', 'validate[required, custom[integer],min[0]]');
// 				$smd.siblings('em').hide();
// 				$th.siblings('em').hide();
// 				$bql.siblings('em').hide();
// 			}
// 		});
// 	}

// 	function quantityVal(){
// 		var t = {
// 			t : 0,
// 			f : 0,
// 			n :0
// 		};
// 		$.each($quantity, function(index, el){
// 			if (parseInt($quantity.eq(index).val()) > 0) {
// 				t.t = true;
// 			}else if(parseInt($quantity.eq(index).val()) <= 0){
// 				t.f = true;
// 			};
// 		})
// 		return t;
// 	}
// }
// function assemblySelect(){
// 	var $t = $('.assembly-select');
// 	$t.colaSelect();
// }

// //上传图片
// /* 初始化上传插件 */

// function submit(){
// 	var $mainForm = $('#assembly-upload-form');
// 	var $gerber = $mainForm.find('input[name="gerbar_file"]')
// 	var $assemblyFile = $mainForm.find('input[name="bom_assembly"]')
// 	var $btn = $mainForm.find('.email-btn').find('a');
// 	var $mail = $('input#assembly-mail-input');
// 	var ui = new windowMaskUI();
// 	ui.init();
// 	ui.callback = function(){
// 		window.location.reload();
// 	}

// 	$btn.click(function(event) {
// 		var t = $mainForm.validationEngine('validate');
// 		var t_c = $mail.validationEngine('validate')
// 		var $login = $('#login-btn-top');

// 		if ($login.is(':visible')) {
// 			$login.trigger('click');
// 			return false;
// 		};
// 		if ($.trim($gerber.val()) == '' || $.trim($assemblyFile.val()) == '') {
// 			if ($.trim($gerber.val()) == '') {
// 				$gerber.parents('li').addClass('border-red');
// 			};
// 			if ($.trim($assemblyFile.val()) == '') {
// 				$assemblyFile.parents('li').addClass('border-red');
// 			};
// 		}else{
// 			$gerber.parents('li').removeClass('border-red');
// 			$assemblyFile.parents('li').removeClass('border-red');
// 		};
// 		if (t_c) {
// 			$mail.addClass('border-red').siblings('em').show();
// 		}else{
// 			$mail.removeClass('border-red').siblings('em').hide();
// 		}

// 		console.log(t, t_c)
// 		if (!t) return false;
// 		$.ajax({
// 			url: 'http://www.pcbcart.com/api.php?requestUrl=http://api.pcbcart.com/assembly/confirm',
// 			type: 'POST',
// 			dataType: 'json',
// 			data: $mainForm.serialize(),
// 		})
// 		.done(function(res) {
// 			done(res);
// 		})
// 		.fail(function(err) {
// 			failed();
// 		})
// 	});
// 	function done(res){
// 		if (res.status) {
// 			ui.show()
// 		};
// 	}
// 	function failed(err){
// 		ui.show()
// 	}
// }

// function resetUploadUI() {
// 	$('.upload-list').find('li').removeClass('border-red');
// 	$('.upload-list').find('input').val('');
// 	$('.upload-list').find('.upload-status').text('');
// 	$('.upload-list').find('.assembly-upload-ico').attr('class','assembly-upload-ico');
// }
// function windowMaskUI(){
// 	this.dom = {
// 		$p : $('.Center-Container'),
// 		$ok : $('.Center-Container').find('.Center-Container-Btn').children('.do')
// 	}
// }
// windowMaskUI.prototype = {
// 	show : function(){
// 		var _this = this;
// 		_this.dom.$p.show();
// 	},
// 	hide : function(){
// 		var _this = this;
// 		_this.dom.$p.hide();
// 	},
// 	init : function(){
// 		var _this = this;
// 		_this.dom.$ok.click(function(event) {
// 			_this.hide();
// 			_this.callback();
// 		});
// 		$(document).click(function(e) {
// 			var _con = _this.dom.$p;
// 			if(_con.is(e.target) && _con.has(e.target).length === 0){ // Mark 1
// 				_this.hide()
// 			}
// 		});
// 	},
// 	callback : function(){

// 	}
// }

// uploadJqueryForm('.upload-link');
// function uploadJqueryForm(el){
// 	var $els = $(el),
// 		_url = 'http://api.pcbcart.com/file/upload',
// 		_form = $('<form enctype="multipart/form-data"></form>');

// 	$els.on('change', 'input[type="file"]', function(event) {
// 		event.preventDefault();
// 		var _p = $(this).parent();
// 		var _realIpt = _p.siblings('input[type="hidden"]');
// 		var _statusText = _p.siblings('.upload-status');
// 		var _statusIco = _p.siblings('.assembly-upload-ico');
// 		var _parent = $(this).parents('li');
// 		var _iptClone = $(this).clone();
// 		_iptClone.attr('name', 'download')
// 		_form
// 			.empty()
// 			.append(_iptClone)
// 			.ajaxSubmit({
// 				url: _url,
// 				type: 'POST',
// 				success: function(res) {
// 					if(res.status) {
// 						_realIpt.val(res.data);
// 						_statusText.text('Upload success :' + res.info);
// 						_statusIco.removeClass('ok false').addClass('ok');
// 						_parent.removeClass('border-red');
// 					}else {
// 						_realIpt.val('');
// 						_statusText.text('Upload failed :' + res.info);
// 						_statusIco.removeClass('ok false').addClass('false');
// 						_parent.addClass('border-red');
// 					}
// 				},
// 				error: function(err) {
// 					_realIpt.val('');
// 					_statusText.text('Upload error : The server is updating, please try again...');
// 					_statusIco.removeClass('ok false').addClass('false');
// 					_parent.addClass('border-red');
// 				}
// 			})
// 	});
// }