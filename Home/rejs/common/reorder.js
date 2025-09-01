var LAYER,userOrange,useFields,org_unit,org_m_unit,DEFAULT_MONEY_UNIT,DEFAULT_CURRY_UNIT;

var mask = '<div class="reorder-make"></div>';

quoteFileUpload('.quote-upload-file')
function quoteFileUpload(el, textEl, processEl) {
    $(el).on('change', '[type="file"]', function(){
      if (!check_file($(this)[0])) return
      if(!$(this).val()) return;
      $(this).siblings('input[type="text"]').remove()
      $(this).wrap('<form></form>')
      $(this).after(' <input type="text" name="PCB_SPECS_FILE" value="" style="width:0;height:0;float:left;opacity: 0;">')
    	var $this = $(this)
      var $el = $(this).parents('.quote-upload-file')
	    var textEl = textEl || $el.find('.__text');
	    var processEl = processEl || $el.find('.progress-bar');
      var form = $this.parent('form');
      var formData = new FormData(form[0]);
      $(this).unwrap()
      $.ajax({
          url: '/file/upload',
          type: 'POST',
          data: formData,
          contentType: false,  
          processData: false,
          xhr: function() {
              var xhr = $.ajaxSettings.xhr();
              if(onprogress && xhr.upload) {
                  xhr.upload.addEventListener('progress', onprogress, false);
                  return xhr;
              }
          },
          beforeSend:function() {
              $el.removeClass('ok').addClass('uploading');
              $this.attr('title', 'upload file')
              processEl.css('width', '0%');
          },
          success: function (res) {
            if (!res.status && res.status != 0) {
              $el.removeClass('uploading')
              return
            }else if(res.status == 1){
              $this.siblings('input[name="PCB_SPECS_FILE"]').val(res.data)
              $this.attr('title', res.info)
              textEl.text(res.info)
              $el.removeClass('uploading').addClass('ok')
              $('input[name="download"]').parents('.quote-upload-file ').removeClass('red-border');
            }else{
              $el.removeClass('uploading')
              $this.attr('title', res.info)
              textEl.text(res.info)
              return
            }
            var t = $('#app-form').validationEngine('validate')
            if(t){
              activePayment()
            }
          },  
          error: function (err) {  
            $el.removeClass('uploading')
            $this.attr('title', 'upload file')
            processEl.css('width', '0%')
            textEl.text('Upload failed')
          },
          
      })

      function onprogress(evt) {
        var loaded = evt.loaded;     //已经上传大小情况 
        var tot = evt.total;      //附件总大小 
        var per = Math.floor(100 * loaded / tot);  //已经上传的百分比 
        processEl.css({
            width: per + '%',
        })
	    }
        return false;
    })
    $(el).on("click",'.svg-remove',function(){
      $(this).parents(".quote-upload-file").removeClass("ok")
      $(this).parents(".quote-upload-file").find('.progress-bar').css({width:"0"})
      $(this).parents(".quote-upload-file").find('.__text').text('Upload Gerber File')
      $(this).parents(".quote-upload-file").find('input[type="file"]').val('')
      $(this).parents(".quote-upload-file").find('input[type="file"]').attr('title','')
      $(this).parents(".quote-upload-file").find('input[name="PCB_SPECS_FILE"]').val('')

    })
}
function check_file(obj) {
	var file_limits = ['zip', 'rar','gz' ,'bz2' ,'tar']
	var ext = obj.value.substr(obj.value.lastIndexOf('.') + 1).toLowerCase()
  var accept = true
  	$.each(file_limits, function(i, el) {
		if (el == ext) {
			accept = false
		}
  })
	if (accept) {
    $(obj).parents(".quote-upload-file").addClass('red-border').find('.__text').text('Incorrect format')
    $(obj).parents(".quote-upload-file").find('input[type="file"]').val('')
    $(obj).parents(".quote-upload-file").find('input[type="file"]').attr('title','')
    $(obj).parents(".quote-upload-file").find('input[type="hidden"]').val('')
		return false
	}
	return true
}

var reorderPCB = new PCB();

function initReorder(data){
	var DOMAIN_QUOTE_LIST_REORDER = '/user/getQuoteInfo';
	var LSURL = DOMAIN_QUOTE_LIST+100001;

  //初始化reorder
  reorderPCB.ajaxFuc = function(){
		var _this = this;
    var callback = function(data){
    var result = data.productOptions;
			var layer = data.request.product_id;
			LAYER = data.request.product_id;//reorder版层
			useFields = data.availableChangeFields;//可改选项
			var fileUpload = data.file_upload;//文件信息
			userOrange = data.request.product_options;//用户原始数据
			org_unit = userOrange['PCB_DIMENSION_UNIT'].option;
			
			org_m_unit = userOrange['PCB_CURRENCY'].option;
			DEFAULT_MONEY_UNIT = result['userOptions']['currency'];//货币单位
			DEFAULT_CURRY_UNIT = result['userOptions']['dimension'];//尺寸单位
      
      //文件显示
      if(userOrange['PCB_SPECS_FILE']){
        var  dataFile =  userOrange['PCB_SPECS_FILE']
        if(dataFile.option != '???' && dataFile.option != ''){
          $('input[name="PCB_SPECS_FILE"]').val(dataFile.option_id)
          $('input[name="download"]').attr('title', dataFile.option)
          $('.quote-upload-file').find('.__text').text(dataFile.option)
          $('.quote-upload-file').addClass('ok')
          $('.progress-bar').css('width','100%')
        }
      }
      
			$('.ui-loading-reorder').hide();
      $('.m_u').html(DEFAULT_MONEY_UNIT);
      data.pcb_type == 'stand' ? $('.quote-head-tip').text('Standard PCB Manufacturing Cost Calculator') : $('.quote-head-tip').text('Quickturn PCB Prototype Cost Calculator')
			data.pcb_type == 'stand' ? $('.quote-head-detail').html('"Standard PCB" includes normal FR4, HDI,High-TG,Thick-copper(up to 15oz),Halogen-free PCBs(All the PCBs ordered here will be electrically tested)') : $('.quote-head-detail').html('With short lead time and IPC1 quality level or less spec, Prototype PCB option is ideal for new design functionality test. Use this form to quote and order custom prototype PCBs online.<span class="warming-text">Note: Markings like "07232W-Y173-13" or "16337-232526" will be added on silkscreen/solder mask of prototype boards for our manufacture use.</span>')
			_this.clear(_this.defaults.$container.find('.quo-box'));
			_this.clear(_this.defaults.$container.find('.check'));
			_this.clear(_this.defaults.$container.find('input[type="hidden"]'));
			if (_this.defaults.$State_2.is(':visible')) {
				_this.defaults.$State_2.hide();
			};
			_this.buildDom(result);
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
		_this.ajax.setAttr(DOMAIN_QUOTE_LIST_REORDER,data);
		_this.ajax.get(callback);
  }
    reorderPCB.init();
    reorderPCB.laserStencil(LSURL);
    // reorder 验证(重写quotation的validation方法)
    reorderPCB.selfBehavior = function(){
		var _this = this;
		var par = _this.defaults.$container;
		var input =par.find('input');
		var $layer = par.find('input[name="product_options[PCB_MATERIAL_LAYERS]"]');
		var v = $layer.val();
		var w = par.find('input[name="product_options[PCB_BOARD_SIZE_W]"]');
		var h = par.find('input[name="product_options[PCB_BOARD_SIZE_H]"]');
		var q = par.find('input[name="product_options[PCB_QUANTITY]"]');
		var p = par.find('input[name="product_options[PCB_PART_NUMBER]"]');
		var lead = par.find('input[name="product_options[PCB_LEAD_TIME]"]');
		var plt = par.find('input[name="product_options[PCB_CUSTOM_LEAD_TIME]"]');
		var pr = par.find('input[name="product_options[PCB_REORDER]"]');
		var psf = par.find('input[name="product_options[PCB_SPECS_FILE]"]');
		var prd = par.find('input[name="product_options[PCB_REORDER_DETAIL]"]');
		var gfs = par.find('input[name="product_options[PCB_GOLDFINGERS_OPTION]"]');
		var gfn = par.find('input[name="product_options[PCB_GOLD_FINGERS]"]');
		var gfc = par.find('input[name="product_options[PCB_GOLD_FINGERS_CHAMBER]"]');
		var bbv = par.find('input[name="product_options[PCB_BURIED_BLIND]"]');
		var bbt = par.find('input[name="product_options[PCB_BURIED_BLIND_TIMES]"]');
		var type = par.find('input[name="product_options[PCB_BOARD_TYPE]"]');
		var mater = par.find('input[name="product_options[PCB_MAT_DETAIL]"]');
		var copper_weight = par.find('input[name="product_options[PCB_COPPER_WEIGHT]"]');
		var thickness = par.find('input[name="product_options[PCB_THICKNESS]"]');
		var surface = par.find('input[name="product_options[PCB_SURFACE_FINISH]"]');
		var innter_layer = par.find('input[name="product_options[PCB_INNTERCONNECTED_LAYER]"]');
		var tracing = par.find('input[name="product_options[PCB_MIN_TRACING_SPACING]"]');
		var small_hole = par.find('input[name="product_options[PCB_SMALLEST_HOLES]"]');
		var drill = par.find('input[name="product_options[PCB_LASER_DRILL]"]');
		var solder = par.find('input[name="product_options[PCB_SOLDERMASK]"]');
		var solder_color = par.find('input[name="product_options[PCB_SOLDERMASK_COLOR]"]');
		var solder_color_mat = par.find('input[name="product_options[PCB_SOLDERMASK_MATT]"]');
		var silkscreen_color = par.find('input[name="product_options[PCB_SILKSCREEN_LEGEND_COLOR]"]');
		var silkscreen = par.find('input[name="product_options[PCB_SILKSCREEN_LEGEND]"]');
		var impedance = par.find('input[name="product_options[PCB_IMPEDANCE]"]');
		var ul = par.find('input[name="product_options[PCB_UL]"]');
		var date_code = par.find('input[name="product_options[PCB_DATE]"]');
		var copper_inner = par.find('input[name="product_options[PCB_COPPER_WEIGHT_INNER]"]');
		var status = par.find('input[name="product_options[PCB_REORDER]"]');
		var thicker_au = par.find('input[name="product_options[PCB_ENIG_THICKER_AU]"]');
		var user_note = par.find('input[name="product_options[PCB_NOTE]"]');
		// 用户数据导入
		var user_data = userOrange;
		var a = [];
		var b = [];
		var c = [];
		var d = [];
    var optionUserAry = [];
		var not_same_cunt ='Your current Dimension unit is '+DEFAULT_CURRY_UNIT+'. please go to the <a href="/profile/modify.html?type=1" target="_blank" class="go_to_modify">personal center</a>, to modify the Dimension unit so that we can accurately calculate the price.';
		$.each(input, function(i) {
			var c = input.eq(i);
			var c_name = c.attr('name');
			a.push(c_name);
		});
		// 先取得强制默认选项 
		for (var key in user_data){
			var optionUserAry_list = 'product_options['+key+']';
			optionUserAry.push(optionUserAry_list);
		};
		for(var i=0;i<a.length;i++){
			var stra=a[i];
			var count=0;
			for(var j=0;j<optionUserAry.length;j++){
				var strb=optionUserAry[j];
				if(stra==strb){
					count++;
				}
			}
			if(count==0){//表示数组1的这个值没有重复的，放到返回列表中
				d.push(stra);
			}
		};
		// 循环出用户原始订单数据
		$.each(input, function(i) {
			var isVal = 0;
			var c = input.eq(i);
			var c_name = c.attr('name');
			for (var key in user_data){
				var o_name = 'product_options['+key+']';
				if (c_name == o_name) {
					var v = user_data[key].option;
					var id = user_data[key].option_id;
					// 部分老订单选项为默认值的时候后台传的值为字符串字符
					if(!IsNum(id)){
						id = 1;
					}
					if (!c.is('input[type="radio"]')) {
						c.val(v);
					};
					if (c.is('input[type="hidden"]') && c.hasClass('pcb-option')) {
						if (v == '') {v = '--'};
						var t = c.siblings('.show-text');
						var l = c.siblings('ul').find('li');
						
						$.each(l, function(j) {
							var lv = l.eq(j).attr('data-value');
							var lt = l.eq(j).text();
              var lh = l.eq(j).html();
              var nli = l.eq(j)
							if (c_name == 'product_options[PCB_LEAD_TIME]') {
								if (lt == v && lv == id) {
									c.val(lv);
                  t.html(lh)
                  nli.addClass('active').siblings().removeClass('active')
									isVal = 1;
								}
							}else{
								if (lt == v) {
									c.val(lv);
                  t.html(lh)
                  nli.addClass('active').siblings().removeClass('active')
									isVal = 1;
								}
							};
						});
					};
					
					if (c_name == 'product_options[PCB_BOARD_TYPE]') {
						if (c.is('input[type="radio"]')) {
							if (v == 1 || v == 'single unit' || v == 'Single PCB') {
                type.eq(0).attr('checked', 'true').parent('label').addClass("active").siblings('label').removeClass('active');
                
								changeSizeName(false);
							}else{
								$('.panel').css({
									display: 'block'
								});
								type.eq(1).attr('checked', 'true').parent('label').addClass("active").siblings('label').removeClass('active');
								changeSizeName(true);
							};
						}else{
							if (id != 1 && v != 'Single PCB') {
								$('.panel').css({
									display: 'block'
								});
								changeSizeName(true);
							};
						};
					};
				};
			};
			if (c.is('input[type="checkbox"]')) {
				if (c.val() == 'Yes') {
					c.attr('checked', 'checked');
				};
			};

			if (!isVal) {
        if (c.is('input[type="hidden"]') && c.hasClass('pcb-option')) {
          if (!contains(d,c_name)) {
            if (c_name != 'product_options[PCB_REORDER]') {
							emptyOption(c);
						};
						if (c_name == 'product_options[PCB_LEAD_TIME]') {
							lead.attr('data-changeAlert','1');
						};
					};
				};
			};
		});
		$.each(useFields, function(j) {
			// 禁用相关选项
			var ab = 'product_options['+useFields[j]+']';
			b.push(ab);
		})
		for(var i=0;i<a.length;i++){
			var stra=a[i];
			var count=0;
			for(var j=0;j<b.length;j++){
				var strb=b[j];
				if(stra==strb){
					count++;
				}
			}
			if(count==0){//表示数组1的这个值没有重复的，放到返回列表中
				c.push(stra);
			}
		}
		$.each(c, function(i) {
			var c_i = par.find('input[name="'+c[i]+'"]');
			if (c_i.is('input[type="hidden"]') && c_i.hasClass('pcb-option')) {
				var c_t = c_i.siblings('div.show-text');
				var c_p = c_i.parents('.nice-select').find('li');
				if (!c_i.attr('isActive')) {
					c_p.unbind('click').css({'cursor':'not-allowed','background':'rgb(248, 248, 248)','pointer-events':'none'})
					_this.addDisable(c_p);
					c_t.css({'cursor':'not-allowed','position':'absolute','opacity':'0','display': 'block'});
				};
			}else if(c_i.is('input[type="text"]') && (c_i.hasClass('pcb-option') || c_i.hasClass('pcb-size'))){
				_this.addDisable(c_i)
			}
		});
		// 用户留言滞空
		user_note.val('')
		// 加急hock重置
		$('#PCB_LEADTIME_ERGENT').val('');
		// 为board type 添加禁用遮罩
		$('.radio-box').append(mask);
		maskReorder($('.radio-box'));
		var mask_type = $('.radio-box').find('.reorder-make');
		//为quantity 添加验证规则 
		_this.addValidate(q,'custom[number],min[1]',true);
		// 添加lead time 15天提示
		_this.addWarm(plt.parents('.quo-box'),'Notice:Custom lead time should <font id="lt-day"></font> days later than today',true);
		// 如果订单尺寸和用户默认尺寸单位不统一，拒绝reorder 提示用户更改单位。
		if (DEFAULT_CURRY_UNIT!=org_unit) {
			_this.defaults.$loading.show(0,function(){
				$(this).css({
					backgroundImage: 'none'
				});
			})
			$('.alert_change_unit').attr('is_show', 'true').html(not_same_cunt).slideDown(300);
			unPriceMatrix(true)
			disablePayment();
			return false;
		}else{
      // 如果存在老订单选项缺失或者改变的情况，激活老订单提示，同时拒绝reorder。
			if (oldReorder) {
				isOldReorder();
			}
			_this.defaults.$loading.hide();
			_this.getPrice();
		};
		// 样板重复订货隐藏高级选项
		if (LAYER>10000000) {
	    	$('.advance-title').hide();
	    	unPriceMatrix(false)
	    	prototypeSelf();
	    }else{
	    	standSelf();
	    	unPriceMatrix(false)
	    };
		var block_4_error = _this.defaults.$State_4.find('.option-error').length;
		var block_3_error = _this.defaults.$State_3.find('.option-error').length;
		var block_1_error = _this.defaults.$State_1.find('.option-error').length;
		if (block_1_error>0) {
			window.scrollTo(0,0)
		};
		if (block_3_error>0 && !block_1_error) {
			window.scrollTo(0,350)
		};
		if (block_4_error>0 && !block_3_error) {
			$('.advance-title').trigger('click');
			window.scrollTo(0,document.body.scrollHeight)
		};
		_this.optionFuc(status,1,'hide');
		if (status.val() == 1) {
			var txt = status.siblings('ul').children('li').eq(1).text();
			status.val(2);
			status.siblings('div.show-text').text(txt);
			status.siblings('ul').find("li[data-value="+status.val()+"]").addClass("active");
		};

	    function standSelf(){

	    	_this.singleHide(plt);
	    	_this.optionFuc(copper_weight,9,'hide');
	    	if (copper_weight.val() >= 5 && copper_weight.val() < 9) {
	    		_this.optionFuc(mater,1,'hide');
				_this.optionFuc(mater,2,'hide');
				_this.optionFuc(mater,3,'show');
				_this.optionFuc(mater,4,'hide');
				_this.optionFuc(mater,5,'hide');
				_this.optionFuc(mater,6,'hide');
				_this.triggerPrice(mater,2);
	    	}
			switch (v){
			// 当layer结果为1时，2 sides选项不可用
				case '1':
					_this.singleHide(impedance);
					_this.optionFuc(copper_weight,9,'show');
					break;
				case '2':
					_this.optionFuc(copper_weight,9,'show');
					break;
				//当layer为4时，该规格选项“2”不显示
				case '4':
					_this.optionFuc(innter_layer,3,'hide');
					break;
				default:
					break;
			}

			if (gfs.val() == 1) {
				_this.singleHide(gfc);
        _this.singleHide(gfn);
        //旧数据error处理
        _this.deleteError(gfc);
			};
			if (bbv.val() == 1) {
				_this.singleHide(bbt);
			};
			// 当UL Marking规格选项为“No”时，该规格选项中“Yes-add near to UL marking”不可用(初始化)
			if (ul.val()==1) {
				_this.optionFuc(date_code,2,'hide');
			};
			

			MixFuc();
			sizeFucSurface();


			// 2015-10-10 
			var silkscreen_color_t= silkscreen_color.siblings('div.show-text').text();
			var solder_color_t = solder_color.siblings('div.show-text').text();
			if (silkscreen_color_t == solder_color_t) {
				if (silkscreen_color_t != 'None' && silkscreen_color_t != 'None') {
					$('#no_soldermaskSameModal').trigger('click');
					silkscreen_color.parents('.nice-select').addClass('option-error');
				};
			}else{
				silkscreen_color.parents('.nice-select').removeClass('option-error');
				solder_color.parents('.nice-select').removeClass('option-error');
			};


			// 2015.8.25 更新leadtime匹配不上添加红框已经内容滞空规则
			var theAlertLeadtimeIsChangeText = lead.siblings('.show-text').text();
			leadTimeFuc(state1_1,state1_2,state1_3,state1_4,state1_5);
			
			var theAlertLeadtimeIsChangeTextAfter = lead.siblings('.show-text').text();
			var theAlertLeadtimeIsChange = lead.attr('data-changeAlert') || false;
			if (theAlertLeadtimeIsChange || theAlertLeadtimeIsChangeTextAfter != theAlertLeadtimeIsChangeText) {
				isOldReorder();
				lead.parents('.nice-select').addClass('option-error').children('.show-text').text('');
			};

			_this.changeFuc(lead, function(){
				lead.parents('.nice-select').removeClass('option-error');
			});
			//6.24 LeadTime  新关联
			// 初始化
			q.keyup(function(event) {
				leadTimeFuc(state1_1,state1_2,state1_3,state1_4,state1_5);
			});
			function theAlertLeadtime(){
				if (!theAlertLeadtimeIsChange) return;
				var isChangeText = lead.siblings('.show-text').text();
				if (noChangeText!=isChangeText) {
					lead.parents('.nice-select').addClass('option-error')
				}else{
					lead.parents('.nice-select').removeClass('option-error')
				};
			}
			// 当尺寸大于等于500*500mm时，surface finish选项HASL -Hot Air Solder Leveling和Lead Free HASL - RoHS不可用；
			function sizeFucSurface(){
				var unit = DEFAULT_CURRY_UNIT=='inch'?25.4:1;
				var w_v = w.val()*unit;
				var h_v = h.val()*unit;
				if (w_v >= 500 && h_v >=500 && h_v <900) {
					_this.optionFuc(surface, 1, 'hide');
					_this.optionFuc(surface, 2, 'hide');
					_this.optionFuc(surface, 3, 'show');
					_this.optionFuc(surface, 4, 'show');
					_this.triggerPrice(surface,2);
				}else if(w_v >= 500 && h_v >=900){
					_this.optionFuc(surface, 1, 'hide');
					_this.optionFuc(surface, 2, 'hide');
					_this.optionFuc(surface, 3, 'hide');
					_this.optionFuc(surface, 4, 'hide');
					_this.optionFuc(surface, 5, 'hide');
					_this.optionFuc(surface, 7, 'hide');
					_this.triggerPrice(surface,5);

				}else{
					_this.optionFuc(surface, 1, 'show');
					_this.optionFuc(surface, 2, 'show');
					_this.optionFuc(surface, 3, 'show');
					_this.optionFuc(surface, 4, 'show');
					_this.optionFuc(surface, 5, 'show');
					_this.optionFuc(surface, 7, 'show');
				};
			}

			function leadTimeFuc(c1,c2,c3,c4,c5){
				var unit = DEFAULT_CURRY_UNIT=='inch'?25.4:1;
				var q_v = q.val();
				var w_v = w.val()*unit/1000;
				var h_v = h.val()*unit/1000;
				var total_m = ((w_v*h_v)*q_v).toFixed(2);
				if (0 < total_m && total_m <= 3) {
					c1();
				}else if(3 <total_m && total_m <= 5 ){
					c2();
				}else if(5 <total_m && total_m <= 10){
					c3();
				}else if(total_m > 10){
					c4();
				}else{
					c5();
				}
			}
			function state1_1(){
				_this.triggerPrice(lead,0)
				_this.optionFuc(lead,1,'show');
				_this.optionFuc(lead,2,'hide');
				_this.optionFuc(lead,3,'hide');
				_this.optionFuc(lead,4,'hide');
				_this.optionFuc(lead,5,'show');
				_this.optionFuc(lead,6,'hide');
				_this.optionFuc(lead,7,'hide');
				_this.optionFuc(lead,8,'show');
				_this.optionFuc(lead,9,'hide');
				_this.optionFuc(lead,10,'hide');
				_this.optionFuc(lead,11,'hide');
			};
			function state1_2(){
			 	_this.triggerPrice(lead,1)
				_this.optionFuc(lead,1,'hide');
				_this.optionFuc(lead,2,'show');
				_this.optionFuc(lead,3,'hide');
				_this.optionFuc(lead,4,'hide');
				_this.optionFuc(lead,5,'hide');
				_this.optionFuc(lead,6,'show');
				_this.optionFuc(lead,7,'hide');
				_this.optionFuc(lead,8,'hide');
				_this.optionFuc(lead,9,'show');
				_this.optionFuc(lead,10,'hide');
				_this.optionFuc(lead,11,'hide');
			};
			function state1_3(){
				_this.triggerPrice(lead,2)
				_this.optionFuc(lead,1,'hide');
				_this.optionFuc(lead,2,'hide');
				_this.optionFuc(lead,3,'show');
				_this.optionFuc(lead,4,'hide');
				_this.optionFuc(lead,5,'hide');
				_this.optionFuc(lead,6,'hide');
				_this.optionFuc(lead,7,'show');
				_this.optionFuc(lead,8,'hide');
				_this.optionFuc(lead,9,'hide');
				_this.optionFuc(lead,10,'show');
				_this.optionFuc(lead,11,'hide');
			};
			function state1_4(){
				_this.triggerPrice(lead,3)
				_this.optionFuc(lead,1,'hide');
				_this.optionFuc(lead,2,'hide');
				_this.optionFuc(lead,3,'hide');
				_this.optionFuc(lead,4,'show');
				_this.optionFuc(lead,5,'hide');
				_this.optionFuc(lead,6,'hide');
				_this.optionFuc(lead,7,'show');
				_this.optionFuc(lead,8,'hide');
				_this.optionFuc(lead,9,'hide');
				_this.optionFuc(lead,10,'hide');
				_this.optionFuc(lead,11,'show');
			};
			function state1_5(){
				_this.optionFuc(lead,1,'show');
				_this.optionFuc(lead,2,'hide');
				_this.optionFuc(lead,3,'hide');
				_this.optionFuc(lead,4,'hide');
				_this.optionFuc(lead,5,'show');
				_this.optionFuc(lead,6,'hide');
				_this.optionFuc(lead,7,'hide');
				_this.optionFuc(lead,8,'show');
				_this.optionFuc(lead,9,'hide');
				_this.optionFuc(lead,10,'hide');
				_this.optionFuc(lead,11,'hide');
			}
			/*
			该选项为隐藏项。当Copper Weight (Finished)结果为3oz时，
			如果Material Details原先结果是Standard Tg 140C时，则
			Material Details结果自动改为FR4-High Tg 150C，并出现
			对话框提示：“Only material FR4-High Tg 150C available 
			for the board with 3oz finished copper weight”；如果
			Material Details原先结果是High Tg 170C时，则不做任何变化
			*/ 
			// _this.optionFucTxt(mater,'FR4-Tg 150C','hide');

			_this.changeFuc(copper_weight,function(v, t){
				if (v!=3 && mater.val() == 2) {
					_this.optionFuc(mater,2,'hide');
					_this.triggerPrice(mater,0);
				};
				if (v >=3 && t!='None') {
					$('input[name="product_options[PCB_LEAD_TIME]"]').siblings('ul').find('li[data-minday][show="true"]').hide();

					if ( 4 < lead.val() &&  lead.val() < 8) {
						$('input[name="product_options[PCB_LEAD_TIME]"]').siblings('.show-text').text('--');
						$('input[name="product_options[PCB_LEAD_TIME]"]').parents('.nice-select').addClass('option-error');
					};

					if (mater.val()==1) {
						_this.optionFuc(mater,1,'hide');
						_this.optionFuc(mater,2,'show');
						_this.triggerPrice(mater,1);
						if (v < 5) {
							$('#no_materialModal').trigger('click');
						}
					}else{
						_this.optionFuc(mater,1,'show');
						_this.optionFuc(mater,2,'hide');
					}
					if (v >= 5) {
						/*
						Copper Weight (Finished) 大于等于5时、Material Details 栏变更为FR4-High Tg 170C
						*/
						_this.optionFuc(mater,1,'hide');
						_this.optionFuc(mater,2,'hide');
						_this.optionFuc(mater,3,'show');
						_this.triggerPrice(mater,2);
					}
				}else{
					$('input[name="product_options[PCB_LEAD_TIME]"]').siblings('ul').find('li[data-minday][show="true"]').show();
				};
				if (v<3) {
					_this.optionFuc(mater,1,'show');
					_this.optionFuc(mater,2,'hide');
				};
				if (v >4 && t != 'None') {
					/*
					当Copper Weight (Finished)结果大于4oz时，只有三个
					选项可以用：“HASL -Hot Air Solder Leveling”，
					“Lead Free HASL - RoHS ”和
					“ENIG -Electroless Nickle/Immersion Gold - RoHS”
					*/ 
					_this.optionFuc(surface,4,'hide');
					_this.optionFuc(surface,5,'hide');
					_this.optionFuc(surface,6,'hide');
					_this.optionFuc(surface,7,'hide');
				}else{
					_this.optionFuc(surface,4,'show');
					_this.optionFuc(surface,5,'show');
					_this.optionFuc(surface,6,'show');
					_this.optionFuc(surface,7,'show');
				};
				/*
				Copper Weight (Finished) 大于等于5时、Material Details 栏变更为FR4-High Tg 170C
				*/
				if (v >= 5 && t!='None') {
					_this.optionFuc(mater,4,'hide');
					_this.optionFuc(mater,5,'hide');
					_this.optionFuc(mater,6,'hide');
				}else {
					_this.optionFuc(mater,4,'show');
					_this.optionFuc(mater,5,'show');
					_this.optionFuc(mater,6,'show');
				}

				if (t == 'None') {
					_this.optionFuc(mater,1,'show');
					_this.optionFuc(mater,2,'hide');
					_this.optionFuc(mater,3,'show');
					_this.optionFuc(mater,4,'show');
					_this.optionFuc(mater,5,'show');
					_this.optionFuc(mater,6,'show');
					
				}
				MixFuc();
			})

			_this.optionFuc(solder_color, 7,'hide');
			_this.optionFuc(silkscreen_color,5,'hide');

			type.click(function() {
				var v = $(this).val();
				if (v==1) {
					var s =  _this.defaults.$State_2.find('input[type="hidden"]');
					$.each(s, function(i) {
						_this.singleReset(s.eq(i))
					});
					_this.defaults.$State_2.slideUp();
				}else{
					_this.defaults.$State_2.slideDown();
				};
			});

			
			_this.optionFuc(solder_color_mat,3,'hide');
			_this.changeFuc(solder_color,function(v){
				var p_c = solder_color_mat.parents('.quo-box');
				var t = silkscreen_color.siblings('div.show-text').text();
				var tt = solder_color.siblings('div.show-text').text();
				if (v==1) {
					p_c.find('.reorder-make').remove();
					_this.singleShow(solder_color_mat);
					_this.optionFuc(solder_color_mat,3,'hide')
					_this.optionFuc(solder_color_mat,2,'show')
				}else if(v==4){
					p_c.find('.reorder-make').remove();
					_this.singleShow(solder_color_mat);
					_this.optionFuc(solder_color_mat,3,'show')
					_this.optionFuc(solder_color_mat,2,'hide')
				}else{
					p_c.append('<div class="reorder-make">')
					maskReorder(p_c)
				}
				if (t == tt) {
					if (t != 'None' && tt != 'None') {
						$('#no_soldermaskSameModal').trigger('click');
						solder_color.parents('.nice-select').addClass('option-error');
					};
				}else{
					solder_color.parents('.nice-select').removeClass('option-error');
					silkscreen_color.parents('.nice-select').removeClass('option-error');
				};
				_this.triggerPrice(solder_color_mat,0)
			})
			
			if (solder.val() == 3) {
				var p_cc = solder_color.parents('.quo-box');
				p_cc.append('<div class="reorder-make">')
				maskReorder(p_cc);
				_this.triggerPrice(solder_color,6)
			};

			if (solder_color.val()==1) {
				var p_c = solder_color_mat.parents('.quo-box');
				p_c.find('.reorder-make').remove();
				_this.singleShow(solder_color_mat);
				_this.optionFuc(solder_color_mat,3,'hide')
				_this.optionFuc(solder_color_mat,2,'show')
			}else if(solder_color.val()==4){
				var p_c = solder_color_mat.parents('.quo-box');
				p_c.find('.reorder-make').remove();
				_this.singleShow(solder_color_mat);
				_this.optionFuc(solder_color_mat,3,'show')
				_this.optionFuc(solder_color_mat,2,'hide')
			}else{
				var p_c = solder_color_mat.parents('.quo-box');
				p_c.append('<div class="reorder-make">')
				maskReorder(p_c)
			}

			/*
			当silkscreen结果为None时，该规格的默认选项显示为None
      */ 
     
      if(silkscreen.val() == '3'){
        var p_c = silkscreen_color.parents('.quo-box')
        _this.triggerPrice(silkscreen_color,4)
        p_c.append('<div class="reorder-make">')
        _this.optionFuc(silkscreen_color,5,'show');
        maskReorder(p_c)
      }
			_this.changeFuc(silkscreen,function(v){
				var p_c = silkscreen_color.parents('.quo-box')
				if (v==3) {
					_this.triggerPrice(silkscreen_color,4)
          p_c.append('<div class="reorder-make">')
          _this.optionFuc(silkscreen_color,5,'show');
					maskReorder(p_c)
				}else{
					p_c.find('.reorder-make').remove();
          _this.triggerPrice(silkscreen_color,0)
          _this.optionFuc(silkscreen_color,5,'hide');
				};
			})

			_this.changeFuc(silkscreen_color,function(v){
				var t = silkscreen_color.siblings('div.show-text').text();
				var tt = solder_color.siblings('div.show-text').text();
				if (t == tt) {
					if (t != 'None' && tt != 'None') {
						silkscreen_color.parents('.nice-select').addClass('option-error');
						$('#no_soldermaskSameModal').trigger('click');
					};
				}else{
					silkscreen_color.parents('.nice-select').removeClass('option-error');
					solder_color.parents('.nice-select').removeClass('option-error');
				};
			});

			// reorder 初始化选项
			if (mater.val()==3) {
				_this.optionFucTxt(thickness,factorUnit('2.5 mm'),'hide');
				_this.optionFucTxt(thickness,factorUnit('3.2 mm'),'hide');
			};
			if (mater.val()==5||mater.val()==6) {
				_this.optionFuc(copper_weight,5,'hide');
				_this.optionFuc(copper_weight,6,'hide');
				_this.optionFuc(copper_weight,7,'hide');
				_this.optionFuc(copper_weight,8,'hide');
				_this.optionFuc(copper_inner,5,'hide');
				_this.optionFuc(copper_inner,6,'hide');
				_this.optionFuc(copper_inner,7,'hide');
				_this.optionFuc(copper_inner,8,'hide');
			};
			if (factorUnit(thickness.siblings('.show-text').text())==0.5 || factorUnit(thickness.siblings('.show-text').text())==0.6) {
				_this.optionFuc(surface,1,'hide');
				_this.optionFuc(surface,2,'hide');
				MixFuc();
			};
			if (copper_weight.val()>4) {
				_this.optionFuc(surface,4,'hide');
				_this.optionFuc(surface,5,'hide');
				_this.optionFuc(surface,6,'hide');
				_this.optionFuc(surface,7,'hide');
			};
			if (copper_weight.val()>=3) {
				if (copper_weight.siblings('div.show-text').text() != 'None') {
					lead.siblings('ul').find('li[data-minday][show="true"]').hide();
				};
				if ( 4 < lead.val() &&  lead.val() < 8) {
					lead.siblings('.show-text').text('--');
					lead.parents('.nice-select').addClass('option-error');
				};
			};
			_this.changeFuc(mater,function(v,t){
				if (t=='FR4-Standard Tg 140C' && copper_weight.val()>= 3 && copper_weight.val() <5 && copper_weight.siblings('.show-text').text()!='None') {
					_this.optionFuc(mater,1,'hide');
					_this.optionFuc(mater,2,'show');
					_this.triggerPrice(mater,1)
					$('#no_materialModal').trigger('click');
				}
				/*
				当“Material Details”结果为FR4-High Tg 170C时，该规格选项“2.5mm”和“3.2mm”不可用
				*/ 
				if (t=='FR4-High Tg 170C') {
					// 回滚到默认选项
					if (factorUnit(thickness.siblings('.show-text').text())==2.5 || factorUnit(thickness.siblings('.show-text').text())==3.2) {
						_this.triggerPrice(thickness,0)
					};
					_this.optionFucTxt(thickness,factorUnit('2.5 mm'),'hide');
					_this.optionFucTxt(thickness,factorUnit('3.2 mm'),'hide');
				}else{
					_this.optionFucTxt(thickness,factorUnit('2.5 mm'),'show');
					_this.optionFucTxt(thickness,factorUnit('3.2 mm'),'show');
				};
				/*
				当Material Details结果为Halogen-free和Halogen-free&High TG时，这4个选项不显示
				*/ 
				if (t == 'FR4-Halogen-free' || t == 'FR4-Halogen-free&High TG' || t == 'FR4-Halogen-free&amp;High TG') {
					_this.triggerPrice(copper_weight,0);
					_this.triggerPrice(copper_inner,0);
					_this.optionFuc(copper_weight,5,'hide');
					_this.optionFuc(copper_weight,6,'hide');
					_this.optionFuc(copper_weight,7,'hide');
					_this.optionFuc(copper_weight,8,'hide');
					_this.optionFuc(copper_inner,5,'hide');
					_this.optionFuc(copper_inner,6,'hide');
					_this.optionFuc(copper_inner,7,'hide');
					_this.optionFuc(copper_inner,8,'hide');
				}else{
					_this.optionFuc(copper_weight,5,'show');
					_this.optionFuc(copper_weight,6,'show');
					_this.optionFuc(copper_weight,7,'show');
					_this.optionFuc(copper_weight,8,'show');
					_this.optionFuc(copper_inner,5,'show');
					_this.optionFuc(copper_inner,6,'show');
					_this.optionFuc(copper_inner,7,'show');
					_this.optionFuc(copper_inner,8,'show');
				};
			})

			/*
			当Surface Finish结果为
			ENIG -Electroless Nickle/Immersion Gold - RoHS时，
			规格ENIG（thicker Au）选项都可用；当Surface Finish结果为其它结果时，该规格选项只有None可用；*/
			if (surface.val() == 3) {
				_this.optionFuc(thicker_au,2,'show');
				_this.optionFuc(thicker_au,3,'show');
			}else{
				_this.optionFuc(thicker_au,2,'hide');
				_this.optionFuc(thicker_au,3,'hide');
			};
			_this.changeFuc(surface,function(v){
				if (v==3) {
					$('#no_biggold').trigger('click');
					_this.optionFuc(thicker_au,2,'show');
					_this.optionFuc(thicker_au,3,'show');
				}else{
					_this.triggerPrice(thicker_au,0);
					_this.optionFuc(thicker_au,1,'show');
					_this.optionFuc(thicker_au,2,'hide');
					_this.optionFuc(thicker_au,3,'hide');
				};
			})

			_this.changeFuc(thickness,function(v,t){
				/*
				当规格“Thickness (Finished Board)”结果为0.5mm，
				0.6mm时，该规格的选项“HASL -Hot Air Solder Leveling ”
				和“Lead Free HASL - RoHS”不可用；
				*/ 
				if (factorUnit(t) <= 0.61) {
					$('#no_prototypeThickModal').trigger('click');
					_this.triggerPrice(surface,2)
					_this.optionFuc(surface,1,'hide');
					_this.optionFuc(surface,2,'hide');
				}else{
					_this.triggerPrice(surface,0)
					_this.optionFuc(surface,1,'show');
					_this.optionFuc(surface,2,'show');
				};
				MixFuc();
			})
			function MixFuc(){
				var thick = factorUnit(thickness.siblings('.show-text').text());
				var copper_w = copper_weight.siblings('.show-text').text().split(' ')[0];//copper_w非尺寸
				var small_h = factorUnit(small_hole.siblings('.show-text').text());
				var trac = factorUnit(tracing.siblings('.show-text').text());
				var umcp = DEFAULT_CURRY_UNIT == 'inch' ? 3 : 105;

				if (thick < 4 && copper_w< umcp && (small_h == 0.1 || small_h == 0.15 || trac == 0.07 || trac == 0.05 || trac == 0.08 || trac == 0.06 || trac == 0.1) ){
					_this.singleShow(innter_layer);
					_this.singleHide(bbv);
				}else{
					_this.singleShow(bbv);
					_this.singleHide(innter_layer);
				};
				if(thick < 4 && copper_w< umcp && small_h == 0.10){
					_this.singleShow(drill);
				}else{
					_this.singleHide(drill);
				}
			}
			/*
			当UL Marking规格选项为“No”时，该规格选项中“Yes-add near to UL marking”不可用
			*/ 
			_this.changeFuc(ul,function(v){
				if (v==1) {
					_this.optionFuc(date_code,2,'hide');
				}else{
					_this.optionFuc(date_code,2,'show');
				};
			})
			
			var t_t = 'Laser stencil:',
				t_s = 'Order together with laser stencil'
			_this.defaults.$laserStencilTagTxt.text(t_t);
			_this.defaults.$laserStencilTxt.text(t_s);
	    }
	    function prototypeSelf(){
	    	var v = LAYER.split('100000')[1];
			if (v.indexOf('0')==0) {
				v = v.split('0')[1];
			};
			// 当layer为4时，thickness选项0.4mm不可用；当layer为6时，
			// thickness选项0.6mm不可用；当layer为8时，thickness选项0.8mm不可用。
			if (v==4||v==6||v==8) {
				_this.optionFuc(thickness,2,'hide');
				if (v == 4 && thickness.val() == 2) {
					thickness.parents('.nice-select').addClass('option-error').children('.show-text').text('');
				}
				if (v == 6 || v == 8) {
					_this.optionFuc(thickness, 3,'hide')
					if (thickness.val() == 2 || thickness.val() == 3) {
						thickness.parents('.nice-select').addClass('option-error').children('.show-text').text('');
					}
				};
				// 在客户选择4/6/8层时，请将Inner layer Copper Thickness选项默认为0.5oz，并将1oz和2oz设置为不可选选项。
				// 请在2016.3.14 16.00前安排上线
				_this.triggerPrice(copper_inner, 1);
				_this.optionFuc(copper_inner,1,'hide');
				_this.optionFuc(copper_inner,3,'hide');
			}else if(v==1){
				var s_v = solder.siblings('ul').find('li').eq(1).attr('data-value');
				var s_t = solder.siblings('ul').find('li').eq(1).html();
				solder.val(s_v);
				_this.optionFuc(thickness,2,'hide');
				solder.siblings('.show-text').text(s_t);
				_this.optionFuc(solder,1,'hide');
				_this.optionFuc(silkscreen,3,'hide');
			};

			// 2015.8.25 更新leadtime匹配不上添加红框已经内容滞空规则
			var theAlertLeadtimeIsChangeText = lead.siblings('.show-text').text();
			leadTimeFuc(state1_1,state1_2,state1_3,state1_4);
			
			var theAlertLeadtimeIsChangeTextAfter = lead.siblings('.show-text').text();
			var theAlertLeadtimeIsChange = lead.attr('data-changeAlert') || false;
			if (theAlertLeadtimeIsChange || theAlertLeadtimeIsChangeTextAfter != theAlertLeadtimeIsChangeText) {
				isOldReorder();
				lead.parents('.nice-select').addClass('option-error').children('.show-text').text('');
			};
			
			_this.changeFuc(lead, function(){
				lead.parents('.nice-select').removeClass('option-error');
			});

			// 2015 - 10 -10
			var silkscreen_color_t= silkscreen_color.siblings('div.show-text').text();
			var solder_color_t = solder_color.siblings('div.show-text').text();
			if (silkscreen_color_t == solder_color_t) {
				if (silkscreen_color_t != 'None' && solder_color_t != 'None') {
					silkscreen_color.parents('.nice-select').addClass('option-error');
					$('#no_soldermaskSameModal').trigger('click');
				};
			}else if(silkscreen_color_t =='' || solder_color_t == ''){

      }else{
				silkscreen_color.parents('.nice-select').removeClass('option-error');
				solder_color.parents('.nice-select').removeClass('option-error');
			};

			//6.24 LeadTime  新关联
			// 初始化
			_this.changeFuc(q,function(v,t){
				leadTimeFuc(state1_1,state1_2,state1_3,state1_4);
			})
			function leadTimeFuc(c1,c2,c3,c4){
				var unit = DEFAULT_CURRY_UNIT=='inch'?25.4:1;
				var q_v = q.val();
				var w_v = w.val()*unit/1000;
				var h_v = h.val()*unit/1000;
				var total_m = ((w_v*h_v)*q_v).toFixed(2);
				if (q_v<50&&total_m<1.5) {
					c1();
				}else if(q_v>=50&&total_m<1.5){
					c2();
				}else if(1<= q <= 100 && total_m >= 1.5){
					c3();
				}else{
					c4();
				};
				if (copper_weight.val()>=3) {
					lead.siblings('ul').find('li[data-minday][show="true"]').hide();
					if ( 4 < lead.val() &&  lead.val() < 8) {
						lead.siblings('.show-text').text('--');
						lead.parents('.nice-select').addClass('option-error');
					};
				}else{
					lead.siblings('ul').find('li[data-minday][show="true"]').show();
				};
			}
			function state1_1(){
				_this.triggerPrice(lead,0)
				_this.optionFuc(lead,1,'show');
				_this.optionFuc(lead,2,'show');
				_this.optionFuc(lead,3,'hide');
				_this.optionFuc(lead,4,'hide');
				_this.optionFuc(lead,5,'hide');
				_this.optionFuc(lead,6,'hide');
			};
			function state1_2(){

				_this.triggerPrice(lead,2)
				_this.optionFuc(lead,1,'hide');
				_this.optionFuc(lead,2,'hide');
				_this.optionFuc(lead,3,'show');
				_this.optionFuc(lead,4,'show');
				_this.optionFuc(lead,5,'hide');
				_this.optionFuc(lead,6,'hide');
			};
			function state1_3(){

				_this.triggerPrice(lead,4)
				_this.optionFuc(lead,1,'hide');
				_this.optionFuc(lead,2,'hide');
				_this.optionFuc(lead,3,'hide');
				_this.optionFuc(lead,4,'hide');
				_this.optionFuc(lead,5,'show');
				_this.optionFuc(lead,6,'show');
			};
			function state1_4(){
				_this.optionFuc(lead,1,'show');
				_this.optionFuc(lead,2,'show');
				_this.optionFuc(lead,3,'hide');
				_this.optionFuc(lead,4,'hide');
				_this.optionFuc(lead,5,'hide');
				_this.optionFuc(lead,6,'hide');
			}


			var thick_t = factorUnit(thickness.siblings('.show-text').text());
			var thick_h = thick_t;
			if (surface.val() == 3) {
				_this.optionFuc(thicker_au,2,'show');
				_this.optionFuc(thicker_au,3,'show');
			}else{
				_this.optionFuc(thicker_au,2,'hide');
				_this.optionFuc(thicker_au,3,'hide');
			};

			/*
			询价时禁silkscreen legend 除开 as per the file
			*/
			_this.triggerPrice(solder, 3);
			_this.optionFuc(solder,1,'hide');
			_this.optionFuc(solder,2,'hide');
			_this.optionFuc(solder,3,'hide');
			_this.triggerPrice(silkscreen, 3);
			_this.optionFuc(silkscreen,1,'hide');
			_this.optionFuc(silkscreen,2,'hide');
			_this.optionFuc(silkscreen,3,'hide');


			/*
			当Soldermask color为green时，Silkscreen legend color选项black不可用
			*/

			var solder_color_init = solder_color.val();
			if (solder_color_init==6) {
				_this.triggerPrice(silkscreen_color,1);
				_this.optionFuc(silkscreen_color,1,'hide');
				_this.optionFuc(silkscreen_color,2,'show');
			}else{
				_this.triggerPrice(silkscreen_color,0);
				_this.optionFuc(silkscreen_color,2,'hide');
				_this.optionFuc(silkscreen_color,1,'show');
			};

			_this.changeFuc(solder_color,function(v){
				if (v==6) {
					_this.triggerPrice(silkscreen_color,1);
					_this.optionFuc(silkscreen_color,1,'hide');
					_this.optionFuc(silkscreen_color,2,'show');
				}else{
					_this.triggerPrice(silkscreen_color,0);
					_this.optionFuc(silkscreen_color,2,'hide');
					_this.optionFuc(silkscreen_color,1,'show');
				};
			})

			/*
			当Thickness (Finished Board)≤0.6mm时，Surface Finish只有
			选项“ENIG -Electroless Nickle/Immersion Gold - RoHS ”可以用
			*/ 
			if (factorUnit(thickness.siblings('.show-text').text())<=0.61) {
				$('#no_prototypeThickModal').trigger('click');
				_this.triggerPrice(surface,2)
				_this.optionFuc(surface,1,'hide');
				_this.optionFuc(surface,2,'hide');
			};
			_this.changeFuc(thickness,function(v,t){
				if (factorUnit(t)<=0.61 ) {
					$('#no_prototypeThickModal').trigger('click');
					_this.triggerPrice(surface,2)
					_this.optionFuc(surface,1,'hide');
					_this.optionFuc(surface,2,'hide');
				}else{
					_this.triggerPrice(surface,0)
					_this.optionFuc(surface,1,'show');
					_this.optionFuc(surface,2,'show');
				};
			})

			var t_t = 'Laser stencil:',
			t_s = 'Order together with laser stencil'
			_this.defaults.$laserStencilTagTxt.text(t_t);
			_this.defaults.$laserStencilTxt.text(t_s);
	    }
	}
	slideTool();
    $('.check-box').append(mask);
}
function slideTool(){
    $('.advance-title').click(function(event) {
        var i = $(this).find('i');
        var s = $(this).find('b');
        var t = $('.hide-option-box');
        if (t.is(':hidden')) {
            s.text('Retract')
        }else{
            s.text('Unfold')
        };
        i.toggleClass('a-t');
        t.slideToggle(400,function(){
        	$(this).css('overflow', 'visible');
        	maskReorder($('.check-box'));
        	pinBag();
        });
    });
}

// 禁止Price matrix
function unPriceMatrix(t){
	var m = $('#mt');
	if (!t) {
		m.click(function(event) {
			priceMartixFuc();
		});
		m.removeClass('not-allow');
	}else{
		m.unbind('click');
		m.addClass('not-allow');
	};
}
var $btn = $('#pay_btn');
activePayment();
// 价格矩阵

function priceMartixFuc(){
	var p =  $('#app-box');
	var f = $('#app-form');
	var validate = f.validationEngine('validate');
	var mater = $('#price-matrix-box');
	var mater_btn = $('#price-matrix-submit');
	if (validate) {
		if ($('.price-martix-tr').length>0) $('.price-martix-tr').remove();
		$('.matirx_main').fadeOut(150, function() {
			$('.matirx_load').fadeIn(150);
		});
		$('#no_myModal').trigger('click');
		$('input[name="action"]').val('getPriceMatrix');
		var data = f.serialize(),
		$new_quantity_box = $('#new_quantity'),
		$new_unitprice_box = $('#new_unitprice'),
		$new_toolingcost_box = $('#new_toolingcost'),
		$new_leadtime_box = $('#new_leadtime'),
		$new_total_box = $('#new_total'),
    $new_weight_box = $('#new_weight');

		$.ajax({
			url: 'https://api.pcbcart.com/matrixQuote',
			type: 'POST',
			dataType: 'json',
      data: data,
      xhrFields: {withCredentials: true},
		})
		.done(function(result) {
			mainFuc(result);
		})
		.fail(function() {
			alert("Net error,please try again...");
		})
	}
	function mainFuc(result){

		priceMatrixMarkUp(result, mater);

	var $price_martix_tr = $('.price-martix-tr'),
		$price_matrix_td = $('.price-martix');
		var pn = $('#pcb-number-unit');//pcb number 
		var ppn = $('#pcb-price-unit');//pcb subtotal
		var ppu = $('#pcb-price-unit-price');//pcb unit price
		var ptc = $('#pcb-tooling-unit');
		var ldt = $('#lead-time-box');
		$new_quantity_box.text(pn.text());
		$new_unitprice_box.text(ppu.text());
		$new_toolingcost_box.text(ptc.text());
		$new_leadtime_box.text(ldt.text());
		$new_total_box.text(ppn.text());

	$price_matrix_td.click(function() {
		var $new_unitprice = $(this).find('.uprice').text(),
		$new_total = $(this).children('input').attr('id'),
		$new_toolingcost = $(this).children('input').attr('name'),
		$new_leadtime = $(this).children('input').attr('placeHolder'),
    $new_quantity = $(this).children('input').val(),
    $new_weight = $(this).children('input').attr('data-weight');
		$price_matrix_td.css('background', 'none');
		$(this).css('background', 'rgb(244, 242, 204)');
		$new_quantity_box.text($new_quantity);
		$new_total_box.text($new_total);
		$new_unitprice_box.text($new_unitprice);
		$new_leadtime_box.text($new_leadtime);
		$new_toolingcost_box.text($new_toolingcost);
    $new_total_box.text($new_total);
    $new_weight_box.text($new_weight);
	});
		bindNewBtn()
		function bindNewBtn(){
			mater_btn.click(function() {
        var lt = p.find('input[name="product_options[PCB_LEAD_TIME]"]');
				var nt = $new_leadtime_box.text();
				p.find('input[name="product_options[PCB_QUANTITY]"]').val($new_quantity_box.text());
				p.find('input[name="result[pcb_price]"]').val($new_unitprice_box.text());
				p.find('input[name="result[pcb_weight]"]').val($new_weight_box.text());
				var _lead_time_selcte = $('#PCB_LEAD_TIME').find('option');
				optionFucTxt(lt,nt,'select');
        $('#lead-time-box').text($new_leadtime_box.text());
        $('.close-reveal-modal').trigger('click')
        reorderPCB.getPrice()
			});
		};
	}
};
function validateUserStatus(){
	$.ajax({
		url: '/user/apiCheckLogin',
		type: 'GET',
		dataType: 'json'
	})
	.done(function(data) {
		if (data.status) {
		  $('input[name="action"]').val('add');
      addLaserForm();
			return pageUI();
		}else{
			if ($('#myModal').length>0) {
				$('#myModal').fadeOut(200, function() {
					$('#login-btn-top').trigger('click');
				});
			}else{
				$('#login-btn-top').trigger('click');
			};
			flag_ajax_switch = true;
		};
	})
	.fail(function() {
		allAjaxFuc();
	})
};
function pageUI(){
  $("#windowLoad").fadeOut(200,function(){
      $('#pre-loading').fadeIn(200,function(){
        return $('#app-form').submit();
      })
    })
}
// 添加钢网进主表单
function addLaserForm(){
	var t = $('#laser-check');
	var f = $('.laser-option-box').find('form').find('input[name="STENCIL_TYPE"]').val();
	if (t.is(':checked')) {
		if (f==1) {
			$('.laser-option-box').find('form').find('input[name="STENCIL_NON_FRAMEWORK_PRICES"]').remove();
		}else{
			$('.laser-option-box').find('form').find('input[name="STENCIL_FRAMEWORK_PRICES"]').remove();
		};
		var c = $('.laser-option').find('form').find('input');
		$('#app-form').find('.laser-hide-box').append(c);
	};
}
// 老订单Notice遮罩
function isOldReorder(){
    $('.pcb-dwj,.mask').fadeIn(500);
    $('.confirm-btn,.close').bind('click', function(event) {
        oldReorderClose();
    });
};
function oldReorderClose(){
    $('.pcb-dwj,.mask').fadeOut(300);
}
function emptyOption(tag){
	var $this = tag;
	$this.val('').removeAttr('style').removeAttr('readonly');
	$this.attr('isActive', 'true');
	if ($this.is('input[type="hidden"]') && $this.hasClass('pcb-option')) {
		var st = $this.siblings('.show-text');
		var sp = $this.parents('.nice-select')
		st.removeAttr('style')
		sp.removeAttr('style').removeAttr('readonly');
		st.html('');
		sp.addClass('option-error');
	}else{
		$this.addClass('option-error');
	};
	$this.addClass('validate[required]');
	return oldReorder = true;
}

function IsNum(s){
    if (s!=null && s!=""){
        return !isNaN(s);
    }
    return false;
}
function contains(a, obj) {
    for (var i = 0; i < a.length; i++){
        if (a[i] === obj) {
            return true;
        }
    }
    return false;
}
function optionFucTxt(ele,t,tag) {
	var c = ele,tt = t;
	c.siblings('ul').find('li[show="true"]').each(function(i) { 
		if ($(this).text() == tt) {
			var v = $(this).attr('data-value');
      var t = $(this).html();
      $(this).addClass('active').siblings().removeClass('active')
			c.val(v);
			c.siblings('.show-text').text(t);
		};
	});
};

function goToCart() {
	disablePayment();
  var t = $('#app-form').validationEngine('validate');
  //var fileName = $('input[name="PCB_SPECS_FILE"]').val();
  // if(!fileName){
  //   $('input[name="download"]').parents('.quote-upload-file ').addClass('red-border');
  //   $('html,body').animate({scrollTop: 0});
  // }else{
  //   $('input[name="download"]').parents('.quote-upload-file ').removeClass('red-border');
  // }

	if (t) {
    //if(!fileName) return false
    if($('.pcb-total-price-num').html() == '0.00'){
      reorderPCB.getPrice()
      return
    } 
		if ($('#loaderImage').is(':visible')||$('#app-form').find('.option-error').length>0) {
			activePayment();
			return false; 
		}else{
			validateUserStatus();
		}
	}else{
		activePayment();
		flag_ajax_switch = true;
	};
};
function printInt(){
	var jt = $('#app-form').find('p.error:visible');
	if (jt.length > 0) {
		$('.print_btn').attr('data-reveal-id', '');
		return false;
	};
	if (parseInt($('#pcb-price-unit').text()) <= 0 || $('.pcb-total-price-num').eq(0).is(':hidden')) {
		$('.print_btn').attr('data-reveal-id', '');
		$('#app-form').validationEngine('validate');
		return false;
	}else{
		$('.print_btn').attr('data-reveal-id', 'printModal');
	};
	var ly = $('#app-form').find('input[name="product_options[PCB_MATERIAL_LAYERS]"]').val();
	if (ly>10000000) {
		$('.print-title-mask').hide();
		$('.print-title-name').text('Prototype PCB Quotation');
		$('.print-matrix').hide();
		$('.print-content').find('.print-matirx-loading').hide();
	}else{
		$('.print-title-mask').show();
		$('.print-matrix').show();
		$('.print-title-name').text('Standard PCB Quotation');
		$('.print-content').find('.print-matirx-loading').css('height', '297px').show();
	};
	
	$('table.print-matrix').css('margin-bottom', '0').find('tbody').hide();
	$(".laser_attr_list,.product_attr_list,.print-matrix").find('tbody').empty();
	var _part_n = $('#app-form').find('input[name="product_options[PCB_PART_NUMBER]"]').val();
	$('#p_part_number').text(_part_n);
	var pcb_total = $('#pcb-price-unit').text();
	var pcb_q = $('#pcb-number-unit').text();
	var pcb_t = $('#pcb-tooling-unit').text();
	var pcb_u = $('#pcb-price-unit-price').text();
	var laser_total = $('#sl-price-unit').text();
	var laser_q = $('#sl-number-unit').text();
	var laser_u = $('#sl-price-unit-single').text();
	var subtotal = $('.pcb-total-price-num').eq(0).text();
	var pcb_lt = $('#lead-time-box').text();
	var p_date = getTime();

	var pcbData = addDateS('#app-form');
	var pp = $(".product_attr_list").find('tbody');

	$("#p_qty").text(pcb_q);
	$("#p_unit").text(pcb_u);
	$("#p_tooling").text(pcb_t);
	$("#p_total_p").text(pcb_total);
	$("#a_total").text(subtotal);
	$("#pcb_lt").text(pcb_lt);
	$("#p_date").text(p_date);
	printMateriax();
	appendDataToPage(pcbData,pp);
	if ($('#laser-check').is(':checked')) {
		$(".laser_attr_list").show();
		$("#l_qty").text(laser_q);
		$("#l_unit").text(laser_u);
		$("#l_total_p").text(laser_total);
		var lp = $(".laser_attr_list").find('tbody');
		var lsData = addDateS('.laser-box');
		appendDataToPage(lsData,lp);
		$('#print-ls-cost').show();
	}else{
		$("#l_qty").text('0');
		$("#l_unit").text('0.00');
		$("#l_total_p").text('0.00');
		$('#print-ls-cost').hide().css('overflow', 'hidden');
		$(".laser_attr_list").hide().css('overflow', 'hidden');
	};
}
function addDateS(e){
	var _unit =$('.unit-bg').eq(0).text();
	var $container = $(e);
	var ary_t = [];
	var ary_name = [];
	var check_name = [];
	var check_val = [];
	var $lists  =$container.find('.quo-box');
	var $checks = $container.find('.check-box').find('.check');

	$checks.each(function(i) {
		var $check = $checks.eq(i);
		var $check_name = $check.find('label').text();
		var $check_val = $check.find('input[type="checkbox"]').is(':checked')?'Yes':'None';
		check_name.push($check_name)
		check_val.push($check_val)
	});

	$lists.each(function(i) {
		var $list = $lists.eq(i);
		if ($list.hasClass('overflow') || $list.css('display') == 'none') {
			return;
		}else{
			var _input = $list.find('input');
			var _label = $list.find('label');
			if (_input.length<1) {
				return;
			}else if(_input.length == 1){
				if ($('#app-form').find('input:radio[type="radio"][name="product_options[PCB_BOARD_TYPE]"]:checked').val() == 1 || $('#app-form').find('input[type="hidden"][name="product_options[PCB_BOARD_TYPE]"]').val() == 1) {
					if (_input.attr('name')=='product_options[PCB_PANEL]' ||
						_input.attr('name')=='product_options[PCB_PANEL_ROUTING]'||
						_input.attr('name')=='product_options[PCB_PANEL_X_OUT]'||
						_input.attr('name')=='product_options[PCB_PANEL_ARRAY]'||
						_input.attr('name')=='product_options[PCB_ROUTE_PROCESS]') {
						return;
					};
				};
				var t = _input.is('input[type="text"]')?_input.val():_input.siblings('.show-text').text();
				var la = _label.text();
			}else{
				if (_input.eq(0).is('input[type="radio"]')) {
					var t = ($list.find('input[type="radio"]:checked').val() ==1 )?'single unit':'panel';
					var la = _label.eq(0).text();
				};
				if (_input.eq(0).attr('name') == 'product_options[PCB_BOARD_SIZE_W]') {
					var t = $('#pcb_w').val()+ _unit + "*" + $('#pcb_h').val() + _unit;
					var la = _label.text();
				};
			};
			ary_t.push(t);
			ary_name.push(la);
		};
	});
	return {
		name :ary_name.concat(check_name),
		v : ary_t.concat(check_val)
	};
}
function appendDataToPage(data,p){
	var names = data.name;
	var vs = data.v;
	$.each(names, function(i) {
		if(i&1){
			var name = names[i-1],
				name_s = names[i];
			var attr = vs[i-1],
				attr_s = vs[i];
			var _makeup = '<tr><td class="head-td">'+name+'</td><td>'+attr+'</td><td class="head-td">'+name_s+'</td><td>'+attr_s+'</td></tr>';
		}else if(i== names.length-1){
			var name = names[i];
			var attr = vs[i];
			var _makeup = '<tr><td class="head-td">'+name+'</td><td>'+attr+'</td><td class="head-td"></td><td></td></tr>';
		}else{
			return;
		}
		p.append(_makeup)
	});
}
function printMateriax(){
	var f = $('#app-form');
	var ly = f.find('input[name="product_options[PCB_MATERIAL_LAYERS]"]').val();
	if (ly>10000000) {
		return;
	}
	$('input[name="action"]').val('getPriceMatrix');
	var data = f.serialize();
	$.ajax({
		url: 'https://api.pcbcart.com/matrixQuote',
		type: 'POST',
		dataType: 'json',
		data: data
	})
	.done(function(result) {
		makeUpMatrix(result);
	})
	.fail(function() {
		alert("Net error,please try again...");
	})
}
function makeUpMatrix(data){
	priceMatrixMarkUp(data, $('table.print-matrix'));
	$('.print-content').find('.print-matirx-loading').hide(0,function(){
		$('.print-matirx-loading').height(0);
		$('table.print-matrix').css('margin-bottom', '20px').find('tbody').show();
		$('.print-title-mask').hide();
	})
}
function printQuo(){
    $( '.print-body').jqprint();
}
function updatePrint(){
	var c = $('.print-pdf').html();
	var c_hidden = $('.print-pdf').find(':hidden').remove();
	var cc = $('.print-pdf').html();
	$('.print-pdf').empty().html(c);
	var ip = $('#hide-print-form').find('input');
	ip.val(cc);
	$('#hide-print-form').submit();
}



autoPiexlScreen();

$(window).resize(function(event) {
	autoPiexlScreen()
});

function autoPiexlScreen(){
	var $box = $('#small-screen-box');

	if ($(window).width() < 1580) {
		$box.width($(window).width() - 350).addClass('isSmallScreen')
	}else {
		$box.width(1200).removeClass('isSmallScreen');
	}
}