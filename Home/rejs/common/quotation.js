/*
pcbcart quotation func&ajax area v1.0.0
EthanOrange.
---------------------------------------
pcbcart quotation rebuild--------------
EthanOrange.
*/
var $btn = $('#pay_btn');
var _t_price;
var _f_price;
var error_len;
var ajaxLock = true;
var DOMAIN_QUOTE_LIST = '//api.pcbcart.com/product/';
var DEFAULT_CURRY_UNIT;
var DEFAULT_MONEY_UNIT;
var LIMIT_SIZE_MIN = 5;
var LIMIT_SIZE_MAX = 1000;
var PIN_LOCK = false;
var IS_FREE = null;
var PART_NUMBER=null;
var BOARD_SIZE_W=null;
var BOARD_SIZE_H=null;
var QUANTITY=null;
var MartixData=null;
var factor;
function PCB(){
	//默认target
	this.defaults = {
		$appBox : $('#app-box'),
		$box : $('#pcb-box'),
		$container : $('#app-form'),
		$hBox : $('#app-form').find('.h-box'),
		$State_1 : $('#app-form').find('.main-state'),
		$State_2: $('#app-form').find('.panel'),
		$State_3: $('#app-form').find('.state-more'),
		$State_4: $('#app-form').find('.hide-option-box .h-o-b'),
		$loading : $('.ui-loading-big'),
		$pcbOptionList : $('#pcb-name-list'),
		$lsOptionList : $('#ls-name-list'),
		$submit_btn : null,
		$loadIMG : $('#loaderImage'),
		BOX_FADE_IN_TIME : 300,
		NUMBER_FADE_IN_TIME : 300,
		MONEY_UNIT : null,
		CURRY_UNIT : null,
		$totalPriceNum : $('.pcb-total-price-num'),//subtotal number
		$totalPriceBox : $('#pcb-total-price'),//subtotal number
		$pcbNumber : $('#pcb-number-unit'),//pcb number 
		$pcbPrice : $('#pcb-price-unit'),//pcb subtotal
		$pcbPriceUnit : $('#pcb-price-unit-price'),//pcb unit price
		$pcbToolingCost : $('#pcb-tooling-unit'),//pcb tooling cost
		$slNumber : $('#sl-number-unit'),// laser number
		$slPrice : $('#sl-price-unit'),//laser subtotal
		$slPriceUnit : $('#sl-price-unit-single'),//laser unit price
		$laserStencilBox :$('.laser-option-box'),// laser container
		$laserStencilOption :$('.laser-box'),// laser container
		$laserShowHide :$('.laser-option'),// laser container
		$laserStencilTagTxt : $('#ls_txt_free'),
		$laserStencilTxt : $('#laser_stencil_txt'),
		$lsFreeOne : $('#one_free'),
		$leadTimeBox : $('#lead-time-box'),
	};

	this.ajax = {
		_url : '',
    _data : '',
		setUrl : function(url){
			this._url = url;
		},
		setAttr : function(url,data){
			this._url = url;
			this._data = data;
		},
		getData : function (url,callback){
			var data = productStore[url];
			return callback(data);
		},
		get : function(callback){
			$.ajax({
				url: this._url,
				type: 'GET',
				data: this._data,
        		dataType: 'jsonp',
			})
			.done(function(result) {
				if (result.result === 'Access denied') {
					document.location.href = '/';
				} else {
					callback(result);
				}
			})
		},
		post : function(callback){
			$.ajax({
				url: this._url,
				type: 'POST',
				dataType: 'json',
        data: this._data,
        xhrFields: {withCredentials: true},
			})
			.done(function(result) {
				callback(result);
			})
		}
	}
};

PCB.prototype = {
	// 初始化
	init : function(url,callback){
    var _this = this;
		var url = DOMAIN_QUOTE_LIST + url;
		_this.show(_this.defaults.$loading, function(){
				_this.getSelect(url)
			}
		);
		callback && callback();
	},
	show : function (ele,callback){
		var _this = this;
		ele.fadeIn(_this.defaults.BOX_FADE_IN_TIME, callback);
	},
	hide : function(ele,callback){
		var _this = this;
		ele.fadeOut(_this.defaults.BOX_FADE_IN_TIME, callback);
	},
	//预加载主框架 selectType = 1 默认
	getSelect : function(url){
		var _this = this;
		if (ajaxLock) {
			ajaxLock = false;
			_this.resetLaserTag();
			_this.resetNumber();
			_this.ajaxFuc(url);
		};
	},
	// ajax请求成功后执行 buildDom，然后隐藏loading显示主框架
	ajaxFuc : function(url){
		var _this = this;
		var callback = function(result){
      _this.clear(_this.defaults.$container.find('.quo-box'));
      _this.clear(_this.defaults.$container.find('.qtybox'));
			_this.clear(_this.defaults.$container.find('.check'));
			_this.clear(_this.defaults.$container.find('input[type="hidden"]'));
			if (_this.defaults.$State_2.is(':visible')) {
				_this.defaults.$State_2.hide();
			};
			_this.buildDom(result);
			_this.defaults.$loading.hide();
			_this.show(_this.defaults.$appBox,function(){
				ajaxLock = true;//打开ajax锁
				//初始化化pinBag方法 （固定右侧列表）
				var v = _this.defaults.$container.find('input[name="product_options[PCB_MATERIAL_LAYERS]"]').val()
				_this.defaults.$container.find('input[name="product_id"]').val(v)
				!PIN_LOCK && pinBag();
				_this.loadingHeight();
				if (QUANTITY&&BOARD_SIZE_H&&BOARD_SIZE_W&&PART_NUMBER) {
					_this.getPrice();
				};
			});
		}
		_this.ajax.setAttr(url,'');
		_this.ajax.get(callback);

	},
	selectFuc : function(p){
		p.find('[name="nice-select"]').click(function(e){
			e.stopPropagation();
		});
		p.find('[name="nice-select"] li').hover(function(e){
			$(this).toggleClass('on');
			e.stopPropagation();
		});
	},
	loadingHeight : function(){
		var _this = this;
		var c_h = _this.defaults.$appBox.height();
        _this.defaults.$loading.height(c_h)
	},
	// 构建主体dom
	typeFuc : function(ary,wrap,name){
		var  _this = this;
		var type = ary.opttype;
		var text = ary.opttext;
		var clas = ary.optclass;
		var notice = (ary.notice)?'<span class="pcb-prompt" title="'+ary.notice+'"></span>':'';
		var option = ary.options;
		var color = ary.isColorOption;
		var h = ary.isHidden;
		var b = 0;
		var _clas = (!name)?'product_options['+clas+']':clas;
		if (h) return false;
		switch (type) {
			case 'Text':
				if (clas == 'PCB_BOARD_SIZE_W') {
					var box = '<div class="quo-box clearfloat">'+
							'<label><em class="must">*</em><font id="size_name">Board</font> Size</label>'+
		                        '<div class="par col-5" style="width:100px">'+
		                            '<input type="text" id="pcb_w" name="product_options[PCB_BOARD_SIZE_W]" class="pcb-size" />'+
		                            '<span class="unit-bg">'+DEFAULT_CURRY_UNIT+'</span>'+
		                        '</div>'+
		                        '<div class="txt center">'+
		                            'X'+
		                        '</div>'+
		                        '<div class="par col-5" style="width:100px">'+
		                            '<input type="text" id="pcb_h" name="product_options[PCB_BOARD_SIZE_H]" class="pcb-size" />'+
		                            '<span class="unit-bg">'+DEFAULT_CURRY_UNIT+'</span>'+
		                        '</div>'+
		                        '<p class="error"></p>'+
		                      
		                    '</div>';
				}else if(clas == 'PCB_BOARD_SIZE_H'){
					return;
				}else if(clas == 'PCB_QUANTITY' || clas == 'PCB_PART_NUMBER'){
					var box = '<div class="quo-box clearfloat">'+
		                        '<label><em class="must">*</em>'+text+' '+notice+'</label>'+
		                        '<div class="option-box"><input type="text" name="'+_clas+'" class="pcb-option" value="" /><div>'+
		                    '</div>';
				}else{
					var box = '<div class="quo-box clearfloat">'+
		                        '<label>'+text+' '+notice+'</label>'+
                            '<div class="option-box"><input type="text" name="'+_clas+'" class="pcb-option" value="" /><div>'+
		                    '</div>';
				};
				b = 0
				break;

			case 'SelectBox':
				if (clas == 'STENCIL_FRAMEWORK_PRICES' || clas == 'STENCIL_NON_FRAMEWORK_PRICES') {
					var box = '<div class="quo-box clearfloat">'+
		                        '<label>'+text + ' (' + DEFAULT_CURRY_UNIT+') '+notice+'</label>'+
		                        '<div class="nice-select" name="nice-select">'+
		                            '<input type="hidden" class="pcb-option" name="'+_clas+'" value="" />'+
		                            '<div class="show-text"></div>'+
		                            '<ul></ul>'+
		                        '</div>'+
		                    '</div>';
				}else if( clas == 'PCB_BOARD_TYPE'){
					var box = '<div class="quo-box clearfloat">'+
		        			'<label><em class="must">*</em>'+text+' '+notice+'</label>'+
		                        '<div class="radio-box">'+
	                                '<div class="radio">'+
	                                	'<label class="active" title="'+option[0].option+'"><div class="text-box i1">'+option[0].option+'</div><input type="radio" checked class="validate[required]" name="'+_clas+'" value='+option[0].option_id+' /><div class="type-box"><img src="/Public/Home/images/newIndex/board-type-1.png" /></div></label>'+
	                                    '<label title="'+option[1].option+'"><div class="text-box">'+option[1].option+'</div><input  class="validate[required]" type="radio" name="'+_clas+'" value='+option[1].option_id+' /><div class="type-box"><img src="/Public/Home/images/newIndex/board-type-2.png" /></div></label>'+
	                                '</div>'+
		                        '</div>'+
		                    '</div>';
				}else if(clas == "PCB_QUANTITY"){
					var box = '<div class="qtybox">'+
		                        '<label>'+text+' '+notice+'</label>'+
		                        '<div class="option-box">'+
                                '<input type="text" class="pcb-option pcb_qty" name="'+_clas+'" value="" readonly="readonly"/>'+
                                '<ul class="scrollbar-ul"></ul>'+
		                        '</div>'+
		                    '</div>';
				}else{
					var box = '<div class="quo-box clearfloat">'+
		                        '<label>'+text+' '+notice+'</label>'+
		                        '<div class="nice-select" name="nice-select">'+
		                            '<input type="hidden" class="pcb-option" name="'+_clas+'" value="" />'+
		                            '<div class="show-text"></div>'+
		                            '<ul></ul>'+
		                        '</div>'+
		                    '</div>';
				};
				
		        b = 0;
				break;
			case 'Radio button':
		        if (clas == 'PCB_BOARD_TYPE') {
		        	var box = '<div class="quo-box clearfloat">'+
		        			'<label><em class="must">*</em>'+text+' '+notice+'</label>'+
		                        '<div class="radio-box">'+
	                                '<div class="radio">'+
	                                	'<label class="active" title="'+option[0].option+'" ><div class="text-box i1">'+option[0].option+'</div><input checked class="validate[required]" type="radio" name="'+_clas+'" value='+option[0].option_id+' /><div class="type-box"><img src="/Public/Home/images/newIndex/board-type-1.png" /></div></label>'+
	                                    '<label title="'+option[1].option+'"><div class="text-box">'+option[1].option+'</div><input type="radio" name="'+_clas+'" value='+option[1].option_id+' /><div class="type-box"><img src="/Public/Home/images/newIndex/board-type-2.png" /></div></label>'+
	                                '</div>'+
		                        '</div>'+
		                    '</div>';
		        }else {
		        	var box = '<div class="quo-box clearfloat">'+
								'<label>'+text+' '+notice+'</label>'+
		                        '<div class="radio-box">'+
	                                '<div class="radio">'+
	                                	'<label title="'+option[0].option+'"><div class="text-box i1">'+option[0].option+'</div><input  class="validate[required]" type="radio" name="'+_clas+'" value='+option[0].option_id+' /><div class="type-box"><img src="/Public/Home/images/newIndex/board-type-1.png" /></div></label>'+
	                                    '<label title="'+option[1].option+'"><div class="text-box">'+option[1].option+'</div><input type="radio" name="'+_clas+'" value='+option[1].option_id+' /><div class="type-box"><img src="/Public/Home/images/newIndex/board-type-2.png" /></div></label>'+
	                                '</div>'+
		                        '</div>'+
		                    '</div>';
		        }
		        b = 0
				break;
			case 'Checkbox' :
				var box = '<div class="check col-33">'+
	                            '<label><input type="checkbox" class="'+clas+'" name="'+_clas+'" value='+option[0].option+' /> '+text+notice+'</label>'+
	                        '</div>';
	            b = 1
				break;
			default:
				break;
		}
		if (b) {
			_this.defaults.$appBox.find('.hide-option-box .check-box').append(box);
		}else{
			wrap.append(box);//动态加载Dom
		};
		
		if (option) {
			$.each(option, function(j) {
				var cl;
				if (color) {
					var c_t = option[j].option.substring(0,3);
					switch (c_t){
						case 'Gre':
							cl = 'green';
							break;
						case 'Blu':
							cl = 'blue';
							break;
						case 'Red':
							cl = 'red';
							break;
						case 'Bla':
							cl = ''
							break;
						case 'Whi':
							cl = 'white';
							break;
						case 'Yel':
							cl = 'yellow';
							break;
						case 'Non':
							cl = 'none';
							break;
						default:
							break;
					}
					var cube = '<span class="cube '+cl+'"></span>';
					var options = '<li data-value='+option[j].option_id+'>'+cube+option[j].option+'</li>';
				}else{
					if (clas == 'STENCIL_FRAMEWORK_PRICES' || clas == 'STENCIL_NON_FRAMEWORK_PRICES') {
						var new_option_text = option[j].option.split('--')[0];
						var new_option_val = option[j].option.split('--')[1];
            var new_option_id = option[j].option_id;
            
						var options = '<li data-value='+new_option_val+' data-id='+new_option_id+'>'+new_option_text+'</li>';
          } else if(clas == 'PCB_QUANTITY'){
            var options = '<li><input type="radio" name="qty" id="qty'+option[j].option_id+'" data-value='+option[j].option_id+'><label for="qty'+option[j].option_id+'">'+option[j].option+'</label></li>';
          }else{
						var options = '<li data-value='+option[j].option_id+'>'+option[j].option+'</li>';
					}
				};
				if (j == 0) {
          var txt = (cube)?(cube+option[j].option):option[j].option;
          
					if(clas == 'PCB_BOARD_TYPE') {
						var txt = '--';
						_this.defaults.$appBox.find('input[name="'+_clas+'"]').parents('.nice-select').addClass('option-error');
					}
					_this.defaults.$appBox.find('input[name="'+_clas+'"]').siblings('.show-text').html(txt);
					if (type=='SelectBox' && clas != 'PCB_BOARD_TYPE') {
						_this.defaults.$appBox.find('input[name="'+_clas+'"]').val(option[j].option_id);
					};
				};
        _this.defaults.$appBox.find('input[name="'+_clas+'"]').siblings('ul').append(options);
        _this.defaults.$appBox.find('input[name="'+_clas+'"]').siblings('ul').find("li[data-value="+_this.defaults.$appBox.find('input[name="'+_clas+'"]').val()+"]").addClass("active");
			});
		};
	},
	buildDom : function(result){
		var _this = this;
		var d = result;
		var h_input = d['hidden'];
		var b1 = d['block1'] && d['block1'] || null;
		var b2 = d['block2'] && d['block2'] || null;
		var b3 = d['block3'] && d['block3'] || null;
		var b4 = d['block4'] && d['block4'] || null;

		DEFAULT_CURRY_UNIT = d.userOptions.dimension;
		DEFAULT_MONEY_UNIT = d.userOptions.currency; 
		factor = (DEFAULT_CURRY_UNIT=='inch')?25.4:1;

		$('.m_u').text(DEFAULT_MONEY_UNIT);

		//form top hidden value;
		var _hps = {
			'target' : 'cart',
			'action' : 'add',
			'product_id' : '',
			'original_quantity' : '',
			'original_time_factor' : '',
			'result[pcb_quantity]' : '',
			'result[pcb_lead_time]' : '',
			'result[pcb_price]' : '',
			'result[pcb_weight]' : '',
      'result[quote_id]' : '',
      'result[old_price]':''
		}
		for ( var key in _hps) {
			var _hp = '<input type="hidden" readonly name='+key+' value="'+_hps[key]+'"/>'  
			_this.defaults.$hBox.append(_hp);
		};

		$.each(h_input, function(i) {                                            

			var _hide_value = h_input[i].options?h_input[i].options[0].option:'';

			var _hide_class = h_input[i].optclass,

			_hide_input = '<input type="hidden" readonly id="'+_hide_class+'" name="product_options['+_hide_class+']" value="'+_hide_value+'" />';

			_this.defaults.$hBox.append(_hide_input);
		});

		if (b1) {
			$.each(b1, function(i) {
				_this.typeFuc(b1[i],_this.defaults.$State_1);
				_this.singleHide(_this.defaults.$container.find('input[name="product_options[PCB_SPECS_FILE]"]'))
			});
			if (PART_NUMBER!=null) {
				_this.defaults.$container.find('input[name="product_options[PCB_PART_NUMBER]"]').val(PART_NUMBER);
			};
			if (BOARD_SIZE_W!=null) {
				_this.defaults.$container.find('input[name="product_options[PCB_BOARD_SIZE_W]"]').val(BOARD_SIZE_W);
			};
			if (BOARD_SIZE_H!=null) {
				_this.defaults.$container.find('input[name="product_options[PCB_BOARD_SIZE_H]"]').val(BOARD_SIZE_H);
			};
			if (QUANTITY!=null) {
				if (!_this.defaults.$container.find('input[name="product_options[PCB_QUANTITY]"]').is('input[type="hidden"]')){
					_this.defaults.$container.find('input[name="product_options[PCB_QUANTITY]"]').val(QUANTITY)
				}
			};
		};
		if (b2) {
			$.each(b2, function(i) {
				_this.typeFuc(b2[i],_this.defaults.$State_2.find('.state'));
			});
		};
		if (b3) {
			$.each(b3, function(i) {
				_this.typeFuc(b3[i],_this.defaults.$State_3);
			});
			var t = "PCB_COPPER_WEIGHT_INNER";
			var p = _this.defaults.$container.find('input[name="product_options['+t+']"]');
			if (p.length<1) {
				var n_p = '<div class="quo-box overflow"></div>';
				var s = _this.defaults.$State_3.find('.quo-box').eq(1);
				s.after(n_p);
			};
		};
		if (b4) {
			$.each(b4, function(i) {
				_this.typeFuc(b4[i],_this.defaults.$State_4);
			});
		};


		//_this.clear(_this.defaults.$pcbOptionList.find('tbody'));

		pcbTabsList();
		userAction();
		_this.selectFuc(_this.defaults.$container);

		/*
		给所有可选选项添加询价方法
		*/
		_this.blurAndChange(_this.defaults.$container.find('.pcb-option'),true);
		_this.blurAndChange(_this.defaults.$container.find('.pcb-size'),true);
		_this.blurAndChange(_this.defaults.$container.find('.nice-select'),true);
		_this.blurAndChange(_this.defaults.$container.find('.check'),true);
		_this.blurAndChange(_this.defaults.$container.find('.radio'),true);
		_this.blurAndChange(_this.defaults.$container.find('.scrollbar-ul'),true);
		_this.selfBehavior();
		_this.leadTime();//加载时间控件
		_this.initLeadTimeTxt();//初始化leadtime的文本显示值
	},
	//各个版特性功能区域
	selfBehavior : function(){
	},
	//选择层数 （会更新整个视图）
	selectLayer : function(v,callback){
		var _this = this;
		var v = DOMAIN_QUOTE_LIST+v;
		_this.init(v);
		callback && callback();
	},
	//主表单验证
	validate : function (){
		var _this = this,red;
		var t = _this.defaults.$container.validationEngine('validate');
		var isRadio = $('input[type="radio"][name="product_options[PCB_BOARD_TYPE]"]');
		var type = _this.defaults.$container.find('input[name="product_options[PCB_BOARD_TYPE]"]:checked');

		if (!isRadio.length && $('input[name="product_options[PCB_BOARD_TYPE]"]').val() == 'none') {
			$('input[name="product_options[PCB_BOARD_TYPE]"]').parents('.nice-select').addClass('option-error');
		}else if(!isRadio.length) {
			$('input[name="product_options[PCB_BOARD_TYPE]"]').parents('.nice-select').removeClass('option-error');
		}

		if(!type.length) {
			$('input[name="product_options[PCB_BOARD_TYPE]"]').parents('.radio-box').addClass('option-error');
		}else{
			$('input[name="product_options[PCB_BOARD_TYPE]"]').parents('.radio-box').removeClass('option-error');
		}
		if (t) {
			if( isRadio.length > 0 && !type.length ) return;
			setTimeout(function(){
				var red = _this.defaults.$container.find('.option-error:visible').length;
				var red_o = _this.defaults.$container.find('.border-red:visible').length;
				if (red>0 || red_o>0) {
					t = false;
					if (_this.defaults.$totalPriceBox.is(':hidden')) {
						_this.defaults.$totalPriceBox.show();
						_this.defaults.$loadIMG.hide();
					};
					clearTimeout(_t_price);
				}
			},5);
		}else {
			t = false;
		};
		return t;
	},
	//给选项绑定blur和change事件
	blurAndChange : function (ele,t){
		var _this = this;
		var c = ele;
		var v,o_v;
		if (c.is('input[type="text"]')) {
        $('.pcb_qty').click(function(){
          $(this).attr("readonly","readonly")
          var dataVal = $(this).val()
          $('.scrollbar-ul').css('display','flex').find('input[type="radio"]').attr("name",'qty')
          if(dataVal) $('.scrollbar-ul').find("input[data-value="+dataVal+"]").attr("checked","checked").parent().siblings().find("input[type='radio']")
        })
        c.keydown(function(event) {
          o_v = $(this).val();
        });
        c.keyup(function(event) {
          v = $(this).val();
          if (v !== o_v) {
            t && _this.getPrice();
          };
          if ($(this).attr('id')=='pcb_w'||$(this).attr('id')=='pcb_h') {
            var e = $(this).parents('.quo-box').find('.error');
            var psz = $(this).parents('.quo-box').find('.pcb_size');
            var w = $('#pcb_w'),h = $('#pcb_h');
            if (w.hasClass('option-error')||h.hasClass('option-error')) {
              e.show();
              psz.hide();            
            }else{
              e.hide()
              psz.show()
            };
          };
        });
    }else if(c.is('.scrollbar-ul')){
      var p = c.find('li')
      p.click(function(){
        $(this).parent(".scrollbar-ul").find('input[type="radio"]').attr("name",'')
        var v = $(this).find('input[type="radio"]').attr("data-value")
        $(this).parent(".scrollbar-ul").hide().siblings('input[type="text"]').val(v)
      })
    }else if(c.is('.nice-select')){
			var p = c.find('ul').children('li');
			o_v = c.find('input[type="hidden"]').val();
				p.click(function(e){
					var n = $(this).parent('ul').siblings('input').attr('name');
					var sp = $(this).parents('.nice-select');
          var val  = $(this).attr('data-value');
          var txt = $(this).html();
          $(this).parents('[name="nice-select"]').find('.show-text').html(txt);
          $(this).addClass('active').siblings().removeClass('active')
					$(this).parents('[name="nice-select"]').find('input[type="hidden"]').val(val);
					if (n != 'product_options[PCB_MATERIAL_LAYERS]'){
						sp.removeClass('option-error');
						t && _this.getPrice();
					}else{
						PART_NUMBER = _this.defaults.$container.find('input[name="product_options[PCB_PART_NUMBER]"]').val();
						BOARD_SIZE_W = _this.defaults.$container.find('input[name="product_options[PCB_BOARD_SIZE_W]"]').val();
						BOARD_SIZE_H = _this.defaults.$container.find('input[name="product_options[PCB_BOARD_SIZE_H]"]').val();
						QUANTITY = _this.defaults.$container.find('input[name="product_options[PCB_QUANTITY]"]').val();
						_this.init(val);
					}
					e.stopPropagation();
				});
			
		}else{
      o_v = c.find('input:checked').val();
			var p = c.find('input');
			if (p.is('input[type="checkbox"]')) {
        p.click(function(event) {
					var name = $(this).attr('class').split('PCB_')[1];
					var PCBTC_NAME = 'PCBTC_'+name;
					if ($(this).is(':checked')) {
						$(this).val('Yes')
            $('#'+PCBTC_NAME).val('Yes')
					}else{
						$(this).val('None')
						$('#'+PCBTC_NAME).val('None')
					};

					t && _this.getPrice();
				});
      }else if(p.is('input[type="radio"]')){
        p.click(function(event) {
          if ($(this).is(':checked')) {
            $(this).parent().addClass('active').removeClass('option-error').siblings().removeClass('active option-error')
					}
					t && _this.getPrice();
				});
      }else{
				p.click(function(event) {
					t && _this.getPrice();
				});
			};
			
		};

	},
	//询问价格
	getPrice : function (){
		var _this = this,url,data,l;
		var p = _this.defaults.$container;
		var action = p.find('input[name="action"]');
		var product_id = p.find('input[name="product_id"]');
		var layer_id_li = p.find('input[name="product_options[PCB_MATERIAL_LAYERS]"]').siblings('ul').children('li');
    var layer_id_t = p.find('input[name="product_options[PCB_MATERIAL_LAYERS]"]').siblings('.show-text').text();
    //延时项特殊处理
    var gfs = p.find('input[name="product_options[PCB_GOLDFINGERS_OPTION]"]');
    var gfn = p.find('input[name="product_options[PCB_GOLD_FINGERS]"]');
    if(gfs.val() == '1'){
      _this.removeValidate(gfn,'validate[required,custom[number]] option-error');
    }
		var validate_value = _this.validate();
		$.each(layer_id_li, function(i) {
			if ((layer_id_li.eq(i).text() == layer_id_t)) {
				l = layer_id_li.eq(i).attr('data-value');
			};
    });
		if (validate_value) {
			_f_price = 1;
			disablePayment();
			clearTimeout(_t_price);
			_this.defaults.$totalPriceBox.hide();
			_this.defaults.$loadIMG.show();
			action.val('quote');
			product_id.val(l);
			url = 'https://api.pcbcart.com/quote',
			_t_price = setTimeout(function(){
				data = p.serialize();
				_this.ajax.setAttr(url,data);
				_this.ajax.post(callback);
				_f_price = 0;
			},1500)
			function callback(result){
        if(result.status == false){
          $("#no_changeUnitModal").trigger("click")
          return false
        }
				MartixData = null;
				var res = {};
				var result = result.data.price;
				var pcb_subtotal = result.price;
				var pcb_qty = result.pcb_quantity;
				var toolingcost = result.toolingcost;
				var unit_price = result.unitprice;

				res = {
					1 : [ pcb_subtotal , _this.defaults.$pcbPrice ],
					2 : [pcb_qty,_this.defaults.$pcbNumber],
					3 : [toolingcost,_this.defaults.$pcbToolingCost],
					4 : [unit_price,_this.defaults.$pcbPriceUnit]
				}
				_this.updateView(res);
        _this.subTotal();
        _this.setPrice(result)
			};

		}else {
			disablePayment();
		};
	},
	//总价
	subTotal : function(){
		var _this = this;
		var pcb_price = _this.defaults.$pcbPrice.text();
		var ls_price = _this.defaults.$slPrice.text();
		var total = Number(pcb_price) + Number(ls_price);
		_this.defaults.$totalPriceNum.text(total.toFixed(2));
		if (!_f_price) {
			_this.defaults.$loadIMG.hide(0,function(){
				_this.defaults.$totalPriceBox.show();
				if ($('.alert_change_unit').attr('is_show') || _this.defaults.$appBox.find('.option-error:visible').length > 0) {
					disablePayment()
				}else{
					activePayment();
				};
			});
		};
		
  },
  setPrice :function(data){
    var p = $('.h-box')
    p.find("input[name='result[pcb_price]']").val(data.pcb_price)
    p.find("input[name='result[pcb_weight]']").val(data.weight)
    p.find("input[name='result[quote_id]']").val(data.quote_id)
    p.find("input[name='result[pcb_quantity]']").val(data.pcb_quantity)
    p.find("input[name='result[old_price]']").val(data.oldprice)
  },
	//再次生成DOM,清理之前循环出的DOM结构
	clear : function (ele){
		ele.remove();
	},
	initLeadTimeTxt : function(){
		var _this = this;
		var lt = _this.defaults.$container.find('input[name="product_options[PCB_LEAD_TIME]"]').siblings('.show-text').text();
		_this.defaults.$leadTimeBox.text(lt);
	},
	resetNumber : function (){
		var _this = this;
		_this.defaults.$totalPriceNum.text('0.00');
		_this.defaults.$pcbNumber.text('0');
		_this.defaults.$pcbPrice.text('0.00');
		_this.defaults.$pcbPriceUnit.text('0.00');
		_this.defaults.$pcbToolingCost.text('0.00');
		_this.defaults.$slNumber.text('0');
		_this.defaults.$slPriceUnit.text('0.00');
		_this.defaults.$slPrice.text('0.00');
		//_this.initLeadTimeTxt();
	},
	//钢网整体重置为默认值
	resetLS : function(){
		var _this = this;
		var p = _this.defaults.$laserStencilBox.find('form input');
		$.each(p, function(i) {
			_this.singleReset(p.eq(i));
		});

	},
	//重置钢网数据视图
	resetLaserNumber : function(){
		var _this = this;
		_this.defaults.$slNumber.text('0');
		_this.defaults.$slPriceUnit.text('0.00');
		_this.defaults.$slPrice.text('0.00')
	},
	//钢网显隐按钮重置
	resetLaserTag : function(){
		var _this = this;
		var t = _this.defaults.$laserStencilBox.find('input[type="checkbox"][name="switch"]');
		t.is(':checked') && t.removeAttr('checked');
		_this.resetLS();
		_this.resetLaserNumber();
		_this.hideLaser();
	},
	//钢网功能
	laserStencil : function (url){
		var _this = this;
		var p = _this.defaults.$laserStencilBox;
		var TYPE_VALUE;
		var callback = function (result){
			_this.show(p,function(){

				buildLaserDom(result);//构造dom

				toggleShow();//绑定laerStencil事件

				//同步钢网part number为当前版层的partnumber 因为laserStencil主功能只执行一次,直接以#类进行筛选不会出现多次绑定的情况。
				syncKeyEvens(_this.defaults.$container.find('input[name="product_options[PCB_PART_NUMBER]"]'),p.find('input[name="STENCIL_PART_NUMBER"]'),'_stencil');
				_this.blurAndChange(_this.defaults.$laserStencilBox.find('.pcb-option'));
				_this.blurAndChange(_this.defaults.$laserStencilBox.find('.pcb-size'));
				_this.blurAndChange(_this.defaults.$laserStencilBox.find('.nice-select'));
				_this.blurAndChange(_this.defaults.$laserStencilBox.find('.check'));
				_this.blurAndChange(_this.defaults.$laserStencilBox.find('.radio'));
		

				_this.hideLaser();//加载laser stencil之后将其隐藏

			})
		}
		function filterLaserSize(ary){
			$.each(ary, function(i) {
				ary.eq(i).split('--')
			});
		}
		//构建DOM
		var buildLaserDom = function(data){
			var d = data;
			var b1 = data['block1'] && data['block1'] || null;
			DEFAULT_CURRY_UNIT = d.userOptions.dimension;
			DEFAULT_MONEY_UNIT = d.userOptions.currency; 
			var h = data['hidden'];
			if (b1) {
				$.each(b1, function(i) {
					_this.typeFuc(b1[i],_this.defaults.$laserStencilOption.find('form'),true);
				});
			};
			var s1 = _this.defaults.$laserStencilOption.find('input[name="STENCIL_NON_FRAMEWORK_PRICES"]').siblings('ul').find('li');
			var s2 = _this.defaults.$laserStencilOption.find('input[name="STENCIL_FRAMEWORK_PRICES"]').siblings('ul').find('li');

			smallList(s1);
			smallList(s2);
			function smallList(ele){
				ele.css({
					height: '32px',
					lineHeight:'32px',
					fontSize:'12px'
				});
				// ele.hover(function() {
				// 	$(this).css({
				// 		fontSize:'16px',
				// 		height:'16px',
				// 		lineHeight:'16px'
				// 	})
				// }, function() {
				// 	$(this).css({
				// 		fontSize:'12px',
				// 		height:'10px',
				// 		lineHeight:'10px'
				// 	})
				// });
			}
			$.each(h, function(i) {
				if (h[i].optclass =='STENCIL_FREE_MAX_DIMENSION') {
					var f_v = h[i].options[0].option.split('*');
					var f_w = f_v[0];
					var f_h = f_v[1];
					var STENCIL_FREE_W = '<input id="free_w" type="hidden" value="'+f_w+'">',
						STENCIL_FREE_H = '<input id="free_h" type="hidden" value="'+f_h+'">',
						STENCIL_FRAMEWORK_PRICES_ID = '<input type="hidden" name="STENCIL_FRAMEWORK_PRICES_ID" value="">',
						STENCIL_NON_FRAMEWORK_PRICES_ID = '<input type="hidden" name="STENCIL_NON_FRAMEWORK_PRICES_ID" value="">',
						STENCIL_PRICE = '<input type="hidden" name="STENCIL_PRICE" value="">',
						STENCIL_SIZE = '<input type="hidden" name="STENCIL_SIZE" value="">';
						_this.defaults.$laserStencilOption.append(STENCIL_FREE_W);
						_this.defaults.$laserStencilOption.append(STENCIL_FREE_H);
						_this.defaults.$laserStencilOption.find('form').append(STENCIL_PRICE);
						_this.defaults.$laserStencilOption.find('form').append(STENCIL_SIZE);
						_this.defaults.$laserStencilOption.find('form').append(STENCIL_FRAMEWORK_PRICES_ID);
						_this.defaults.$laserStencilOption.find('form').append(STENCIL_NON_FRAMEWORK_PRICES_ID);
				};
			});
      // 全局封装select方法 只加载一次
      pcbTabsList()
			_this.selectFuc(_this.defaults.$laserStencilBox);
			var $sendMePlot = p.find('input[name="STENCIL_SEND_CHECK_PLOT"]');
			var text = 'The stencil will be lasered as standard IPC-7525'
			$sendMePlot.after('<em class="alert222">'+text+'</em>');
			_this.changeFuc($sendMePlot, function(v){
				if (v==2) {
					$sendMePlot.siblings('em').show();
				}else{
					$sendMePlot.siblings('em').hide();
				};
			})
		};
		//显隐切换
		var toggleShow = function(){
			
			var t = p.find('input[type="checkbox"][name="switch"]');
			var type = p.find('input[name="STENCIL_TYPE"]');
			var frame = p.find('input[name="STENCIL_FRAMEWORK_PRICES"]');
			var no_frame = p.find('input[name="STENCIL_NON_FRAMEWORK_PRICES"]');
			var anti = p.find('input[name="STENCIL_ANTI"]');
			laserStencilSize();
			t.click(function(event) {
				defaultVal222();
				if ($(this).is(':checked')) {
					partNumberSame();
					_this.showLaser(); 
					StencilSide();//初始化StencilSide方法
					var layer = _this.defaults.$container.find('input[name="product_options[PCB_MATERIAL_LAYERS]"]');
					// anti.parents('.nice-select').addClass('option-error');
					if (10000100 > layer.val() && layer.val()>10000000) {
						var v = no_frame.val();
						var t = TYPE_VALUE;
						var tt = no_frame.siblings('.show-text').html();
						var qty = p.find('input[name="STENCIL_QUANTITY"]').val(1)
						freeSide(v,tt);
						_this.defaults.$slNumber.text('1');
						type.siblings('ul').children('li').eq(1).trigger('click');
					}else{
						type.siblings('ul').children('li').eq(0).trigger('click');
						_this.laserQty()//初始化钢网数量  (触发总价更新)
					};
				}else{
					// anti.parents('.nice-select').removeClass('option-error');
					_this.resetLaserNumber();
					_this.hideLaser();
					_this.resetLS();
					_this.subTotal();
				};
			});
			_this.changeFuc(type,function(v){
				// 有框和无框切换
				// 切换后生成适应尺寸
				// 最后更新价格
				TYPE_VALUE = v;//输出当前stencil type
				stencilType(v);
				wh(v);
				_this.defaults.$lsFreeOne.hide();
			});

			_this.changeFuc(frame,function(v,t,self){
				var id = self.attr('data-id');
				_this.defaults.$laserStencilOption.find('input[name="STENCIL_PRICE"]').val(v);
				_this.defaults.$laserStencilOption.find('input[name="STENCIL_SIZE"]').val(t);
				_this.defaults.$laserStencilOption.find('input[name="STENCIL_FRAMEWORK_PRICES_ID"]').val(id);
				_this.defaults.$laserStencilOption.find('input[name="STENCIL_NON_FRAMEWORK_PRICES_ID"]').val('0');
				_this.laserUnitPrice(v);
			});
			_this.changeFuc(no_frame,function(v,tt,self){
				var id = self.attr('data-id');
				_this.defaults.$laserStencilOption.find('input[name="STENCIL_PRICE"]').val(v);
				_this.defaults.$laserStencilOption.find('input[name="STENCIL_SIZE"]').val(tt);
				_this.defaults.$laserStencilOption.find('input[name="STENCIL_NON_FRAMEWORK_PRICES_ID"]').val(id);
				_this.defaults.$laserStencilOption.find('input[name="STENCIL_FRAMEWORK_PRICES_ID"]').val('0');
				freeSide(v,tt);
			})
			// _this.changeFuc(anti, function(v){
			// 	anti.parents('.nice-select').removeClass('option-error');
			// 	activePayment();
			// })

			_this.addDisable(p.find('input[name="STENCIL_QUANTITY"]'));//laser stencil 的partNumber为不可输入状态
			_this.addDisable(p.find('input[name="STENCIL_PART_NUMBER"]'));//laser stencil 的partNumber为不可输入状态
			
		}
		var freeSide = function(v,tt){
			// IS_FREE 是否在免费范围
			var pars = _this.defaults.$container.find('input[name="product_options[PCB_MATERIAL_LAYERS]"]').val();
			var side = p.find('input[name="STENCIL_SIDE"]').val();
			var t = TYPE_VALUE;
			var sten_w = tt.split('*')[0];
			var sten_h = tt.split('*')[1];
			var f_w = $('#free_w').val();
			var f_h = $('#free_h').val();
			if (pars>10000000 && pars < 10000100) {
				if (t==2) {
					if ((f_w - sten_w >=0 && f_h - sten_h >=0)||(f_h - sten_w >=0 && f_w - sten_h >=0)) {
						_this.defaults.$slPriceUnit.text(v);
						if (side == 4) {
							_this.defaults.$lsFreeOne.show();
							_this.defaults.$slPrice.text(v);
							_this.defaults.$slPriceUnit.text(v);
						}else{
							_this.defaults.$slPrice.text('0.00');
							_this.defaults.$slPriceUnit.text('0.00');
							_this.defaults.$lsFreeOne.hide();
						};
						_this.subTotal();
						return IS_FREE = true;
					}else{
						_this.defaults.$lsFreeOne.hide();
						_this.laserUnitPrice(v)//触发钢网总价更新
						return IS_FREE = false;
					}
				}else{
					return IS_FREE = false;
				}
			}else{
				_this.laserUnitPrice(v)//触发钢网总价更新
				return IS_FREE = false;
			};
		}
		var syncKeyEvens = function(ele1, ele2, t){
			var content = t?t:'';
			$(ele1).live('keyup', function(event) {
				var v = $(this).val() + content;
				$(ele2).val(v);
			});
		};

		var defaultVal222 = function (){
			var $t = p.find('input[name="STENCIL_ANTI"]');
			$t.siblings('ul').find('li:last').trigger('click');
			//p.find('input[name="STENCIL_SEND_CHECK_PLOT"]').siblings('em').hide();
		}
		var partNumberSame = function(){
			var ls_p = p.find('input[name="STENCIL_PART_NUMBER"]');
			var quo_p = _this.defaults.$container.find('input[name="product_options[PCB_PART_NUMBER]"]');
			ls_p.val(quo_p.val()+'_stencil')
		};
		var stencilType = function(v,callback){
			if (v==1) {
				p.find('input[name="STENCIL_NON_FRAMEWORK_PRICES"]').parents('.quo-box').hide();
				p.find('input[name="STENCIL_FRAMEWORK_PRICES"]').parents('.quo-box').show();
			}else{
				p.find('input[name="STENCIL_FRAMEWORK_PRICES"]').parents('.quo-box').hide();
				p.find('input[name="STENCIL_NON_FRAMEWORK_PRICES"]').parents('.quo-box').show();
			};

			callback && callback();
		}
		var StencilSide = function(){
			var c = p.find('input[name="STENCIL_SIDE"]');
			_this.changeFuc(c,function(v){
				var up =(TYPE_VALUE==1)?p.find('input[name="STENCIL_FRAMEWORK_PRICES"]').val():p.find('input[name="STENCIL_NON_FRAMEWORK_PRICES"]').val();
				if (v==4) {
					_this.defaults.$laserStencilOption.find('input[name="STENCIL_QUANTITY"]').val(2);
					_this.defaults.$slNumber.text('2');
					if (IS_FREE) {
						_this.defaults.$slPriceUnit.text(up);
						_this.defaults.$slPrice.text(up);
						_this.subTotal();
						_this.defaults.$lsFreeOne.show();
					}else{
						_this.defaults.$slPriceUnit.text(up);
						_this.laserQty(true);
						_this.defaults.$lsFreeOne.hide();
					};
				}else{
					_this.defaults.$laserStencilOption.find('input[name="STENCIL_QUANTITY"]').val(1);
					_this.defaults.$slNumber.text('1');
					if (IS_FREE) {
						_this.defaults.$slPriceUnit.text('0.00');
						_this.defaults.$slPrice.text('0.00');
						_this.subTotal();
					}else{
						_this.defaults.$slPriceUnit.text(up);
						_this.laserQty(false);
					};
					_this.defaults.$lsFreeOne.hide();
				}
			})
		}
		var laserStencilSize =  function(){
			var t = p.find('input[type="checkbox"][name="switch"]');
			var $w = $('#pcb_w');
			var $h = $('#pcb_h');
			$w.live('keyup', function(event) {
				if (t.is(':checked')) {
					wh(TYPE_VALUE);
				};
			});
			$h.live('keyup', function(event) {
				if (t.is(':checked')) {
					wh(TYPE_VALUE);
				};
			});
			// 判断是否样板钢网以及取何种比例的外加边框值
		}
		var wh = function (t){
				var f_w = $('#free_w').val();
				var f_h = $('#free_h').val();
				var w_v = $('#pcb_w').val();
				var h_v = $('#pcb_h').val();
				var a = [];
				var type = (t)?t:$('input[name="STENCIL_TYPE"]').val();
				var sizes = (type==1)?'STENCIL_FRAMEWORK_PRICES':'STENCIL_NON_FRAMEWORK_PRICES';
				var size = p.find('input[name="'+sizes+'"]');
				var list = size.siblings('ul').children('li');
				var txt = size.siblings('.show-text');
				var par = _this.defaults.$container.find('input[name="product_options[PCB_MATERIAL_LAYERS]"]').val();
				$.each(list, function(i) {
					var txt = list.eq(i).text();
					var ls_w = txt.split('*')[0];
					var ls_h = txt.split('*')[1];
					if (par>10000000 && par < 10000100) {
						//样板
						var limt = _limit(type);
						if((ls_w - limt >= w_v && ls_h - limt >= h_v) || (ls_h - limt >= w_v && ls_w - limt >= h_v)){
							list.eq(i).show();
							a.push(i);
						}else{
							list.eq(i).hide();
						};
					}else{
						//普通版
						var limt = _limit(type);
						if((ls_w - limt >= w_v && ls_h - limt >= h_v) || (ls_h - limt >= w_v && ls_w - limt >= h_v)){
							list.eq(i).show();
							a.push(i);
						}else{
							list.eq(i).hide();
						};
					};
				});

				var new_t = list.eq(a[0]).html();
				var new_v = list.eq(a[0]).attr('data-value');
				if (a.length<1) {
					list.last().show();
					list.last().trigger('click');
				}else{
					list.eq(a[0]).trigger('click');
					_this.defaults.$laserStencilOption.find('input[name="STENCIL_PRICE"]').val(new_v);
					_this.defaults.$laserStencilOption.find('input[name="STENCIL_SIZE"]').val(new_t);
				};
				// size.siblings('ul').children('li:last').show() //other选项以去掉
			}
		var _limit = function(type){
				var limit;
				if (DEFAULT_CURRY_UNIT=='mm'&&type==1) {
					limit = 160;
				}else if(DEFAULT_CURRY_UNIT!='mm'&&type==1){
					limit = 160/25.4;
				}else if(DEFAULT_CURRY_UNIT=='mm'&&type==2){
					limit = 40;
				}else{
					limit = 40/25.4
				};
				return limit;
			}
		_this.ajax.setAttr(url,'');
		_this.ajax.get(callback);
	},
	//取值
	getVal : function(ele){
		var _this = this;
		var v = ele.val();
		return v;
	},
	//重设值
	changeVal : function(ele,v){
		var _this = this;
		var c = ele;
		if (c.is('input[type="text"]')) {
			c.val(v);
		}else if(c.is('input[type="hidden"]')){
			var p = c.siblings('ul').children('li[data-value='+v+']');
			var t = p.html();
			var txt = c.siblings('.show-text');
			txt.html(t);
			c.val(v);
		};
	},
	laserQty : function(t){
		var _this = this,data={};
		var v = t?2:1;
		_this.defaults.$laserStencilBox.find('input[name="STENCIL_QUANTITY"]').val(v);
		var num = _this.getVal(_this.defaults.$laserStencilBox.find('input[name="STENCIL_QUANTITY"]'));
		data = {
			1 : [ num , _this.defaults.$slNumber ]
		}
		var callback = function (){
				_this.laserSubtotal()//触发钢网总价更新
		}
		_this.updateView(data,callback)//更新钢网数量视图
	},
	laserUnitPrice : function(val){
		var _this = this,data={};
		data = {
			1 : [ val , _this.defaults.$slPriceUnit ]
		}
		var callback = function (){
			_this.laserSubtotal()//触发钢网总价更新
		}

		_this.updateView(data,callback)//更新钢网数量视图
		IS_FREE = false;
	},
	//钢网Subtotal
	laserSubtotal : function(){
		var _this = this,data={};
		var qty = _this.defaults.$slNumber;//钢网数量
		var unit_p = _this.defaults.$slPriceUnit;//钢网单价
		var p =  _this.defaults.$slPrice;//钢网总价
		var subtotal = (qty.text()*unit_p.text()).toFixed(2);//取两位小数

		data = {
			1 : [ subtotal , _this.defaults.$slPrice ]
		}
		var callback = function(){
			_this.subTotal();//钢网价格更新后，刷新总价
		};
		_this.updateView(data,callback);
	},
	//更新ui视图 主要为相关数据更新
	updateView : function(data,callback){
		var _this = this;
		var txt;
		//创建闭包循环出key值
		for(var key in data) {
			(function(key){
				data[key][1].fadeOut(0, function (g){
					$(this).text(data[key][0]).fadeIn(0, function() {
						callback && callback();
					});
				});
			})(key)
		}
	},
	showLaser : function(callback){
		var _this = this;
		// Stencil显示
		_this.defaults.$laserShowHide.show();
		pinBag();
		return callback;
	},
	hideLaser : function(callback){
		var _this = this;
		// Stencil隐藏
		_this.defaults.$laserShowHide.hide();
		return callback;
	},
	getUserBoswer : function(){
		var _this = this;
		var ipt = _this.defaults.$container.find('input[name="product_options[PCB_USER_PLAT_INFO]"]');
		var agent = navigator.userAgent;
		var plat = navigator.platform;
		if (ipt.length) {
			ipt.val(agent + ' ' + plat);
		};
	},
	// Lead time方法
	leadTime : function(){
		var _this = this;
		var p = _this.defaults.$container;
		var time = p.find('input[name="product_options[PCB_LEAD_TIME]"]');
		var plt = p.find('input[name="product_options[PCB_CUSTOM_LEAD_TIME]"]');
		var _hps = {
				'product_options[PCB_CUSTOM_LEAD_TIME_EDIT][Month]':'',
				'product_options[PCB_CUSTOM_LEAD_TIME_EDIT][Day]':'',
				'product_options[PCB_CUSTOM_LEAD_TIME_EDIT][Year]':''
			}
		_this.changeFuc(time,function(v,t,self){
			var minDay = self.attr('data-minday');
			if (minDay) {
				$('#PCB_LEADTIME_ERGENT').val('1');
			}else{
				$('#PCB_LEADTIME_ERGENT').val('2');
			};
			var longgestDay = time.siblings('ul').children('li[show="true"]').eq(-1).text().split(' ')[1];
			$('#lt-day').text(Number(longgestDay)+5)
			if (27 - Number(longgestDay)>0) {
				var minday = '-1969/12/'+(27 - Number(longgestDay));
			}else if(27 - Number(longgestDay)<0){
				var minday = '-1969/11/'+(57 - Number(longgestDay));
			}else{
				var minday = '-1969/11/30';
			};
			var myDate = new Date();

			myDate.setDate(myDate.getDate() + Number(longgestDay) + 5);

			var D = myDate.getDate();
			var M = myDate.getMonth()+1;
			var Y = myDate.getFullYear();

			var date = D+'/'+M+'/'+Y;

			p.find('input[name="product_options[PCB_CUSTOM_LEAD_TIME]"]').datetimepicker({ 
				timepicker:false,
				format:'d/m/Y',
				formatDate:'Y/m/d',
				minDate:minday//设置最小时间
			});
			if (t=='Custom Time Below') {
				//form top hidden value;
				for ( var key in _hps) {
					var _hp = '<input type="hidden" readonly name='+key+' value="'+_hps[key]+'"/>'  
					_this.defaults.$hBox.append(_hp);
				};
				var _day = p.find('input[name="product_options[PCB_CUSTOM_LEAD_TIME_EDIT][Day]"]');
				var _month = p.find('input[name="product_options[PCB_CUSTOM_LEAD_TIME_EDIT][Month]"]');
				var _year = p.find('input[name="product_options[PCB_CUSTOM_LEAD_TIME_EDIT][Year]"]');
				p.find('input[name="product_options[PCB_CUSTOM_LEAD_TIME]"]').datetimepicker({
					value:date,
					onSelectDate : function(ct,$i){
						var v = $i.val();
						var day = v.split('/')[0];
						var month = v.split('/')[1];
						var year = v.split('/')[2];
						_day.val(day);
						_month.val(month);
						_year.val(year);
            _this.defaults.$leadTimeBox.text(v);
            _this.getPrice()
					}
				});
				_this.singleShow(plt);
				var x = plt.val();
				var day = x.split('/')[0];
				var month = x.split('/')[1];
				var year = x.split('/')[2];
				_day.val(day);
				_month.val(month);
        _year.val(year);
			}else{
				for ( key in _hps) {
					var _hp = '<input type="hidden" readonly name='+key+' value="'+_hps[key]+'"/>'  
					_this.defaults.$hBox.find('input[name="'+key+'"]').remove();
				};
				_this.singleHide(plt);
      };
      
			if (plt.is(':visible')) {
				_this.defaults.$leadTimeBox.text(plt.val());
			}else {
				_this.defaults.$leadTimeBox.text(t);
      }
		})
		// _this.addWarm(time.parents('.quo-box'),"The lead time have to be confirmed after file been evaluated, we'll let you know soon if we could not make it within your chose lead time.",true);
		time.parents('.quo-box').find('.warm-txt').css({
			'text-decoration': 'none',
			'line-height': '12px'
		});
	},
	//单片功能——为选项框后添加一个单位
	addUnit : function(ele,text){
		var t = '<i class="unit-bg">'+text+'</i>'
		ele.after(t)
	},
	addWarm :function(tag,content,t){
		var _this = this;
		var foot = t?'':'<div class="warm-footer"><p>No longer display <span class="warm-check"></span></p></div>'
		var html = 	'<div class="warm">'+
                        '<b></b>'+
                        '<div class="warm-txt">'+
                            content+
                        '</div>'+
                        	foot+
                    '</div>';
        tag.append(html);
	},
	addDisable : function(ele,t){
		ele.attr({
			readonly: true,
			disabled : t?'disabled':false
		}).css({
			cursor: 'not-allowed',
			backgroundColor: '#f8f8f8'
		});
	},
	removeDisable : function(ele,t){
		ele.removeAttr('readonly');
		ele.removeAttr('disabled');
		ele.css({
			cursor: 'pointer',
			backgroundColor: '#fff'
		});
	},
	addSmallUL : function(ele){
		var c = ele;
		c.siblings('ul').addClass('small_ul');
	},
	removeDisable : function(ele){
		ele.attr({
			readonly: false
		}).css({
			cursor: 'pointer',
			background: 'none'
		});
	},
	optionFucTxt : function(ele,tt,tag) {
		var _this = this;
		var c = ele;
    var l = c.siblings('ul').children('li');
		$.each(l, function(i) {
			if (l.eq(i).text() == tt) {
				if (tag == 'show') {
					l.eq(i).show()
				}else if(tag == 'hide'){
					l.eq(i).hide();
				}else if(tag == 'select'){
					var v = l.eq(i).attr('data-value');
					var t = l.eq(i).html();
					c.val(v);
					c.siblings('.show-text').text(t);
				};
			};
		});
	},
	optionFuc : function(ele,n,tag){
		var _this = this;
		var c = ele;
		if (c.is('input[type="hidden"]')) {
			var p = c.siblings('ul');
			var t = c.siblings('.show-text');
			if (ele.attr('name') == 'product_options[PCB_LEAD_TIME]') {
				if (4 < n && n < 8) {
					p.find('li').eq(n-1).attr('data-minday','true');
				};
			};
			if (tag=='show') {
				p.find('li').eq(n-1).show().attr('show', 'true');
			}else{
				p.find('li').eq(n-1).hide().attr('show', 'false');
			};
		};
	},
	//单选项复原
	singleReset : function(ele){
		if (ele.is('input[type="text"]')) {
			ele.val('');
		}else if(ele.is('input[type="hidden"]')){
			var p = ele.siblings('ul').children('li');
			var txt = ele.siblings('.show-text');
			txt.html(p.eq(0).html());
			ele.val(p.eq(0).attr('data-value'));
		};
	},
	// 封装select onchange事件
	changeFuc : function (ele,callback){
		var c = ele,_this = this;
		var txt = c.siblings('show-text');
		var l = c.siblings('ul').children('li');
		var v,t, self;
		l.click(function(event) {
			v = $(this).attr('data-value');
			t = $(this).html();
			self = $(this);
			callback && callback(v,t,self);
		});
	},
	// 联动触发价格更新
	triggerPrice : function(ele,index){
		var _this = this;
		ele.siblings('ul').children('li').eq(index).trigger('click');
	},
	//单个选项隐藏
	singleHide : function (ele){
		var _this = this;
		var c = ele;
		c.parents('.quo-box').hide();
		_this.singleReset(c);
	},
	//单个选项显示
	singleShow : function (ele){
		var c = ele;
		c.parents('.quo-box').show();
  },
  //旧数据error删除
  deleteError : function(ele){
    var _this = this;
		ele.parent().removeClass("option-error");
  },
	//此方法为验证封装
	//ele对象
	//reg 验证规则
	//t 是否必选项
	addValidate : function(ele,reg,t){
		var r = t?'required,':'';
		ele.addClass('validate['+r+reg+']');
	},
	removeValidate : function(ele,reg){
		ele.removeClass(reg)
	}

};
// 
function pcbTabsList(){
	var target = $('.pcb-prompt');//问号提示控件
	target.poshytip({
		className: 'tip-twitter',
		showTimeout: 1,
		alignTo: 'target',
		alignX: 'right',
		offsetY: -30,
		offsetX: 5,
		allowTipHover: false,
		fade: false,
		slide: false
	});
};
// 右侧价格导航
function pinBag() {
	$(".cart-shop").pin({ 
        containerSelector: ".quo-container"
    });
	PIN_LOCK = true;
};
// 询价支付按钮
function disablePayment(){
	$btn.unbind('click').css({
		background : '#bfbfbf',
		cursor : 'not-allowed'
	});
}
function activePayment(){
	$btn.unbind('click');
	$btn.click(function(event) {
		goToCart();
	}).removeAttr('style');
}
function changeSizeName(t){
	var txt = (t)?'Panel':'Board';
	$('#size_name').text(txt)
}
// 生成遮罩
function maskReorder(ele){
	var h = ele.height();
	var w = ele.width()
	ele.find('.reorder-make').css({
		width: w,
		height: 43
	});
}
/*单位转化*/
function factorUnit(e,t){
  if (factor == 1) return parseFloat(e);
	var unit = (factor == 1)?' mm':' inch';
  var ele = parseFloat(e);
  if(ele ===0.006){
    var tt = (ele*factor).toFixed(2)
  }else{
    var tt = (Math.round(ele*factor*10)/10).toFixed(2);
  }
  //console.log(ele,tt)
	
	return tt;
}
/**
 * 生成价格矩阵
 */
function priceMatrixMarkUp(result,p){
	var par = $('#app-form');
	var $_price_matrix = result.data.priceMatrix;
	var times = par.find('input[name="product_options[PCB_LEAD_TIME]"]').siblings('ul').find('li');
	var show_lead_time_day = par.find('input[name="product_options[PCB_LEAD_TIME]"]').siblings('ul').children('li[show="true"]');
	var time_cout = [];

	$.each(times, function(i) {
		if (times.eq(i).attr('show') == 'true') {
			time_cout.push(i);
		};
  });
	if (time_cout.length<3) {
		$('.print-matrix').addClass('only-two-lead');
		$('.load_ajax_time_low').hide();
  }else{
		$('.print-matrix').removeClass('only-two-lead');
		$('.load_ajax_time_low').show();
	};
	$.each($_price_matrix, function(i,v) {
		var td_quantity = '<td>'+$_price_matrix[i][0].quantity+'</td>';
		var td = '';
		$.each(time_cout, function(h) {		
      var list = v[time_cout[h]];
		 	var p = list.unitprice;
		 	var q = list.quantity;
		 	var tool = list.toolingcost;
		 	var total = list.total;
      var weight = list.weight
		 	td += '<td class="price-martix"><input type="hidden" placeHolder="'+show_lead_time_day.eq(h).text()+'" data-weight="'+weight+'" id="'+total+'" name="'+tool+'" value="'+q+'"><b><font class="m_u"></font><span class="uprice">'+p+'</span></b></td>';
		});
		var new_tr  = '<tr class="price-martix-tr">' + td_quantity + td + '</tr>';
		PriceMatrixShowLeadTime(show_lead_time_day)
		p.find('tbody').append(new_tr);
	});
  $('.m_u').text(DEFAULT_MONEY_UNIT);
  setTimeout(function(){
    $('.matirx_load').fadeOut(150, function() {
      $('.matirx_main').fadeIn(150);
    });
  },150)

}
function PriceMatrixShowLeadTime(p){
	$('.load_ajax_time_mid').text(p.eq(0).text());
	$('.load_ajax_time_fast').text(p.eq(1).text());
	$('.load_ajax_time_low').text(p.eq(2).text());
}
function getTime(){
	var myDate = new Date();
	var year = myDate.getFullYear();
	var month = myDate.getMonth() + 1;
	var day = myDate.getDate();
	return year + '/' + month + '/' + day;
}

function isAssemblyCheckboxFuc(){
	var $checkbox = $('#isAssemblyBox').find('input[type="checkbox"]');
	
	$checkbox.click(function(event) {
		var $p = $('#PCB_ASSEMBLY');
		if($(this).is(':checked')){
			$p.val(1);
		}else{
			$p.val(0);
		}	
	});
}
