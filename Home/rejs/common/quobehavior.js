var LSURL = DOMAIN_QUOTE_LIST+100001;
var standardPCB = new PCB();
var prototypePCB = new PCB();
var user_quote_id = location.href.split('.com/');
var flag_ajax_switch  = false
if (user_quote_id[1].indexOf('quote/prototype-pcb') != -1 ) {
	//判断用户进入接口
    $('#prototype-get').addClass('on').siblings().removeClass();
    longerDate(true);
    prototypePCB.init(10000002,function(){
    	unPriceMatrix(false);
		standardPCB.laserStencil(LSURL);
		topAlertTxt(1);
		advancedaSwitch(true);
		disablePayment();
	});
}else{
	standardPCB.init(2,function(){
		unPriceMatrix(false);
		standardPCB.laserStencil(LSURL);
		advancedaSwitch(false);
		disablePayment();
	});
}
//上传事件

quoteFileUpload('.quote-upload-file')
function quoteFileUpload(el, textEl, processEl) {
    $(el).on('change', '[type="file"]', function(e){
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
            }else if(res.status == 0){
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
          }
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



$('#standard-get').click(function(event) {
	loaderPrice()
	longerDate(false);
	advancedaSwitch(false);
	unPriceMatrix(false);
	standardPCB.init(2);
});

standardPCB.selfBehavior = function(){
	var _this = this;
	var par = _this.defaults.$container;
	var $layer = par.find('input[name="product_options[PCB_MATERIAL_LAYERS]"]');
	var v = $layer.val();
	var w = par.find('input[name="product_options[PCB_BOARD_SIZE_W]"]');
	var h = par.find('input[name="product_options[PCB_BOARD_SIZE_H]"]');
	var q = par.find('input[name="product_options[PCB_QUANTITY]"]');
	var p = par.find('input[name="product_options[PCB_PART_NUMBER]"]');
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
	var solder = par.find('input[name="product_options[PCB_SOLDERMASK]"]');
	var solder_color = par.find('input[name="product_options[PCB_SOLDERMASK_COLOR]"]');
	var silkscreen_color = par.find('input[name="product_options[PCB_SILKSCREEN_LEGEND_COLOR]"]');
	var silkscreen = par.find('input[name="product_options[PCB_SILKSCREEN_LEGEND]"]');
	var impedance = par.find('input[name="product_options[PCB_IMPEDANCE]"]');
	var ul = par.find('input[name="product_options[PCB_UL]"]');
	var date_code = par.find('input[name="product_options[PCB_DATE]"]');
	var copper_inner = par.find('input[name="product_options[PCB_COPPER_WEIGHT_INNER]"]');
	var out = par.find('input[name="product_options[PCB_PANEL_X_OUT]"]');
	var panel = par.find('input[name="product_options[PCB_PANEL]"]');
	var solder_color_mat = par.find('input[name="product_options[PCB_SOLDERMASK_MATT]"]');
	var routing = par.find('input[name="product_options[PCB_PANEL_ROUTING]"]');
	var thicker_au = par.find('input[name="product_options[PCB_ENIG_THICKER_AU]"]');
	var lead = par.find('input[name="product_options[PCB_LEAD_TIME]"]');
	if (DEFAULT_CURRY_UNIT=='inch') {
		var minS = 0.08,maxS = 47.24;
	}else{
		var minS = 3,maxS = 1200;
	};
	var error_t = 'min: '+minS+DEFAULT_CURRY_UNIT+', max: '+maxS+DEFAULT_CURRY_UNIT+'';
	w.parents('.quo-box').find('.error').text(error_t);

	_this.addSmallUL(surface);

	_this.addValidate(w,'custom[number],min['+minS+'],max['+maxS+']',true);
	_this.addValidate(h,'custom[number],min[7],max['+maxS+']',true);

	_this.addValidate(q,'custom[number],min[1]',true);
	_this.addValidate(p,'minSize[1]',true);

	function newWHvalidate(){
		var point = DEFAULT_CURRY_UNIT=='inch'? 0.28 : 7;
		var lessPoint = DEFAULT_CURRY_UNIT=='inch'? 0.12 : 3;
		var error_t = 'min size:'+lessPoint+DEFAULT_CURRY_UNIT+'*'+point+DEFAULT_CURRY_UNIT+', max: '+maxS+DEFAULT_CURRY_UNIT+'';
		w.parents('.quo-box').find('.error').text(error_t);
		function newClass(t){
			return 'pcb-size validate[required,custom[number],min['+t+'],max[1200]]';
		}
		if (w.val()<point) {
			w.removeClass().addClass(newClass(lessPoint))
			h.removeClass().addClass(newClass(point))
		}else if(w.val() >= point){
			w.removeClass().addClass(newClass(point))
			h.removeClass().addClass(newClass(lessPoint))
		};
	}



	_this.singleHide(plt);
	_this.singleHide(pr);
	_this.singleHide(prd);
	_this.singleHide(innter_layer);

	_this.singleHide(gfn);
	_this.singleHide(gfc);
	_this.singleHide(bbt);

	_this.addWarm(plt.parents('.quo-box'),'Notice:Custom lead time should <font id="lt-day"></font> days later than today',true)
	
	//_this.optionFuc(copper_weight,9,'hide');
	switch (v){
		// 当layer结果为1时，2 sides选项不可用
		case '1':
			// _this.optionFuc(silkscreen,2,'hide');
			_this.optionFuc(copper_weight,9,'show');
			_this.singleHide(impedance);
			break;
		case '2':
			_this.optionFuc(copper_weight,9,'show');
			break;
		// 当layer为4时，该规格选项“2”不显示
		case '4':
			_this.optionFuc(innter_layer,3,'hide');
			_this.optionFuc(copper_weight,9,'hide');
			break;
		default:
			_this.optionFuc(copper_weight,9,'hide');
			break;
	}
	// 当UL Marking规格选项为“No”时，该规格选项中“Yes-add near to UL marking”不可用(初始化)
	if (ul.val()==1) {
		_this.optionFuc(date_code,2,'hide');
	};

	newWHvalidate();

	//6.24 LeadTime  新关联
	// 初始化
	leadTimeFuc(state1_1,state1_2,state1_3,state1_4,state1_5);
	w.keyup(function(event) {
		newWHvalidate();
		sizeFucSurface();
		leadTimeFuc(state1_1,state1_2,state1_3,state1_4,state1_5);
	});
	h.keyup(function(event) {
		newWHvalidate();
		sizeFucSurface();
		leadTimeFuc(state1_1,state1_2,state1_3,state1_4,state1_5);
	});
	q.keyup(function(event) {
		leadTimeFuc(state1_1,state1_2,state1_3,state1_4,state1_5);
	});

	// 当尺寸大于等于500*500mm时，surface finish选项HASL -Hot Air Solder Leveling和Lead Free HASL - RoHS不可用；
	sizeFucSurface()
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
			var t = thickness.siblings('div.show-text').text();
			if (factorUnit(t)==0.5 || factorUnit(t)==0.6) {
				_this.triggerPrice(surface,2)
				_this.optionFuc(surface,1,'hide');
				_this.optionFuc(surface,2,'hide');
			}else{
				_this.optionFuc(surface,1,'show');
				_this.optionFuc(surface,2,'show');
			};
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
	// 触发验证
	// _this.triggerPrice(mater,1);

	/*
	该选项为隐藏项。当Copper Weight (Finished)结果为3oz时，
	如果Material Details原先结果是Standard Tg 140C时，则
	Material Details结果自动改为FR4-High Tg 150C，并出现
	对话框提示：“Only material FR4-High Tg 150C available 
	for the board with 4oz finished copper weight”；如果
	Material Details原先结果是High Tg 170C时，则不做任何变化
	*/ 
	//_this.optionFucTxt(mater,'FR4-Tg 150C','hide');

	_this.changeFuc(copper_weight,function(v, t){
		// if (v!=3 && mater.val() == 2) {
		// 	_this.optionFuc(mater,2,'hide');
		// 	_this.triggerPrice(mater,0);
		// };
		if (v >=3 && t != 'None') {
			$('input[name="product_options[PCB_LEAD_TIME]"]').siblings('ul').find('li[data-minday][show="true"]').hide();

			if ( 4 < lead.val() &&  lead.val() < 8) {
				$('input[name="product_options[PCB_LEAD_TIME]"]').siblings('.show-text').text('--');
				$('input[name="product_options[PCB_LEAD_TIME]"]').parents('.nice-select').addClass('option-error');
			};

			_this.triggerPrice(mater,2);
			_this.optionFuc(mater,1,'hide');
			_this.optionFuc(mater,2,'hide');
			_this.optionFuc(mater,3,'show');
			_this.optionFuc(mater,4,'show');
			_this.optionFuc(mater,5,'hide');
			_this.optionFuc(mater,6,'hide');
			
			// if (mater.val()==1) {
			// 	_this.optionFuc(mater,1,'hide');
			// 	_this.optionFuc(mater,2,'show');
			// 	_this.triggerPrice(mater,1);
			// 	if (v < 5) {
			// 		$('#no_materialModal').trigger('click');
			// 	}
			// }else{
			// 	_this.optionFuc(mater,1,'show');
			// 	_this.optionFuc(mater,2,'hide');
			// }

			/*
			Copper Weight (Finished) 大于等于5时、Material Details 栏变更为FR4-High Tg 170C
			*/
			// if (v >= 5) {
			// 	_this.optionFuc(mater,1,'hide');
			// 	_this.optionFuc(mater,2,'hide');
			// 	_this.optionFuc(mater,3,'show');
			// 	_this.triggerPrice(mater,2);
			// }
		}else{
			$('input[name="product_options[PCB_LEAD_TIME]"]').siblings('ul').find('li[data-minday][show="true"]').show();
		};
		if (v<3 && t != 'None') {
			_this.optionFuc(mater,1,'show');
			_this.optionFuc(mater,2,'show');
			_this.optionFuc(mater,3,'show');
			_this.optionFuc(mater,4,'show');
			_this.optionFuc(mater,5,'show');
			_this.optionFuc(mater,6,'show');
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
		// if (v >= 5 && t!='None') {
		// 	_this.optionFuc(mater,4,'hide');
		// 	_this.optionFuc(mater,5,'hide');
		// 	_this.optionFuc(mater,6,'hide');
		// }else {
		// 	_this.optionFuc(mater,4,'show');
		// 	_this.optionFuc(mater,5,'show');
		// 	_this.optionFuc(mater,6,'show');
		// }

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
	_this.optionFuc(silkscreen_color, 5,'hide');

	_this.changeFuc(solder,function(v){
		var p_c = solder_color.parents('.quo-box');
		if (v==3) {
			_this.triggerPrice(solder_color,6)
      p_c.append('<div class="reorder-make">')
      _this.optionFuc(solder_color, 7,'show');
			maskReorder(p_c)
		}else{
			_this.triggerPrice(solder_color,0);
      p_c.find('.reorder-make').remove();
      _this.optionFuc(solder_color, 7,'hide');
		};
	})
	/*
	1. 当Soldermask Color结果为Green时，Matt Color (only add to Green or Black)只有选项None和Green Matt可以用；当Soldermask Color结果为Black时，
	Matt Color (only add to Green or Black)只有选项None和Black Matt可以用。当Soldermask Color结果为其它时，该规格不显示或不可选。
	*/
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

	_this.changeFuc(silkscreen_color,function(v){
		var t = silkscreen_color.siblings('div.show-text').text();
		var tt = solder_color.siblings('div.show-text').text();
		if (t == tt) {
			if (t != 'None' && tt != 'None') {
				$('#no_soldermaskSameModal').trigger('click');
				silkscreen_color.parents('.nice-select').addClass('option-error');
			};
		}else{
			silkscreen_color.parents('.nice-select').removeClass('option-error');
			solder_color.parents('.nice-select').removeClass('option-error');
		};
	});

	/*
	当silkscreen结果为None时，该规格的默认选项显示为None
	*/ 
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
	/*
	当Surface Finish结果为
	ENIG -Electroless Nickle/Immersion Gold - RoHS时，
	规格ENIG（thicker Au）选项都可用；当Surface Finish结果为其它结果时，该规格选项只有None可用；
	*/
	_this.optionFuc(thicker_au,2,'hide');
	_this.optionFuc(thicker_au,3,'hide');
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


	_this.changeFuc(mater,function(v,t){

		if (t=='FR4-Standard Tg 140C' && copper_weight.val() >= 3 && copper_weight.val() < 5 && copper_weight.siblings('.show-text').text()!='None') {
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
				// _this.triggerPrice(thickness,0)
      };
			 _this.optionFucTxt(thickness,factorUnit('2.5 mm') + ' ' + DEFAULT_CURRY_UNIT,'hide');
			 _this.optionFucTxt(thickness,factorUnit('3.2 mm') + ' ' + DEFAULT_CURRY_UNIT,'hide');
			_this.optionFucTxt(thickness,'0.126 inch' ,'hide');
			_this.optionFucTxt(thickness,'0.098 inch' ,'hide');
		}else{
			_this.optionFucTxt(thickness,factorUnit('2.5 mm') + ' ' + DEFAULT_CURRY_UNIT,'show');
      _this.optionFucTxt(thickness,factorUnit('3.2 mm') + ' ' + DEFAULT_CURRY_UNIT,'show');
      _this.optionFucTxt(thickness,'0.126 inch' ,'show');
			_this.optionFucTxt(thickness,'0.098 inch' ,'show');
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
		}

		// 当Material Details结果为“FR4-Halogen-free”和“FR4-Halogen-free”时，给客户提示内容为：The stock of 
		// the halogen material is random, normally it will take additional 10-25 working days for material
		//  refilling, we'll confirm with you about the specific lead time after order processed. 
		if (t == 'FR4-Halogen-free' || t == 'FR4-Halogen-free&High TG' || t == 'FR4-Halogen-free&amp;High TG') {
			$('#no_standard266').trigger('click');
		};
	});
	_this.changeFuc(thickness,function(v,t){
		/*
		标准板，当thickness（finished board）选择结果小于等于0.5mm时，出现对话框提示
		当规格“Thickness (Finished Board)”结果为0.5mm，
		0.6mm时，该规格的选项“HASL -Hot Air Solder Leveling ”
		和“Lead Free HASL - RoHS”不可用；
		*/ 
		if (factorUnit(t) <= 0.5) {
			$('#no_standardThickModal').trigger('click');
		};
		if (factorUnit(t)==0.5 || factorUnit(t)==0.6) {
      //console.log(1)
			_this.triggerPrice(surface,2)
			_this.optionFuc(surface,1,'hide');
			_this.optionFuc(surface,2,'hide');
		}else{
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
		//console.log(thick, copper_w, small_h, trac)
		if (thick < 4 && copper_w< umcp && (small_h == 0.1 || small_h == 0.15 || trac == 0.07 || trac == 0.05 || trac == 0.08 || trac == 0.06 || trac == 0.1) ){
			_this.singleShow(innter_layer);
			_this.singleHide(bbv);
			_this.singleHide(bbt);
		}else{
			_this.singleShow(bbv);
			_this.singleHide(innter_layer);
		};
	}
	/*
	当layer≥4时，且当Min. Tracing/Spacing结果为0.07mm，0.06mm，或Smallest Hole结
	果为0.15mm，0.1mm时才显示该规格，但当Thickness(Finished Board)结果≥4.0mm，或
	Copper Weight (Finished)结果≥3oz时，该规格不显示；
	*/ 
	_this.changeFuc(tracing,function(v){
		if (v==4||v==5) {
			/*
			当Min. Tracing/Spacing结果为0.07mm，0.06mm时不显示
			*/ 
			_this.singleHide(bbv);
			_this.singleHide(bbt);
			_this.triggerPrice(bbv,0);
		}else{
			if (innter_layer.parents('.quo-box').is(':hidden')) _this.singleShow(bbv);
		};
		MixFuc();
	})
	_this.changeFuc(small_hole,function(v){
		MixFuc()
	})
	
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

	_this.changeFuc(gfs,function(v){
		if (v==1) {
      _this.removeValidate(gfn,'validate[required,custom[number]] option-error');
			_this.singleHide(gfc);
			_this.singleHide(gfn);
		}else{
			_this.singleShow(gfn);
			_this.singleShow(gfc);
			_this.addValidate(gfn,'custom[number]',true);
		};
	});
	_this.changeFuc(bbv,function(v){
		if (v==1) {
			bbt.parents('.nice-select').removeClass('option-error');
      _this.triggerPrice(bbt,0);
      _this.singleHide(bbt);
		}else{
			var t = tracing.val();
			if (t<4) {
				bbt.parents('.nice-select').addClass('option-error');
				_this.singleShow(bbt);
			}else{
				bbt.parents('.nice-select').removeClass('option-error');
				_this.singleHide(bbt);
			};
		};
	});
 
	type.click(function() {
		var v = $(this).val();
		if (v==1) {
			var s =  _this.defaults.$State_2.find('input[type="hidden"]');
			$.each(s, function(i) {
				_this.singleReset(s.eq(i))
			});
			changeSizeName(false)
			routing.parents('.nice-select').removeClass('option-error');
			_this.triggerPrice(out,0)
			_this.triggerPrice(panel,0)
			_this.defaults.$State_2.slideUp();
		}else{
      changeSizeName(true)
			_this.optionFuc(routing,1,'hide');
			_this.triggerPrice(out,1)
			_this.triggerPrice(panel,1)
			_this.defaults.$State_2.slideDown(300, function(){
				$(this).css('overflow', 'visible');
      });
      _this.triggerPrice(routing,1)
		};
	});


	var t_t = 'Laser stencil:',
		t_s = 'Order together with laser stencil'
	_this.defaults.$laserStencilTagTxt.text(t_t);
	_this.defaults.$laserStencilTxt.text(t_s);
};

$('#prototype-get').click(function(event) {
	loaderPrice();
	longerDate(true);
	prototypePCB.init(10000002);
	advancedaSwitch(true);
	unPriceMatrix(false);
});
prototypePCB.selfBehavior = function(){
	var _this = this;
	var par = _this.defaults.$container;
	var $layer = par.find('input[name="product_options[PCB_MATERIAL_LAYERS]"]');
	var v = $layer.val().split('100000')[1];
	if (v.indexOf('0')==0) {
		v = v.split('0')[1];
	};
	var w = par.find('input[name="product_options[PCB_BOARD_SIZE_W]"]');
	var h = par.find('input[name="product_options[PCB_BOARD_SIZE_H]"]');
	var q = par.find('input[name="product_options[PCB_QUANTITY]"]');
	var p = par.find('input[name="product_options[PCB_PART_NUMBER]"]');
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
	var solder = par.find('input[name="product_options[PCB_SOLDERMASK]"]');
	var solder_color = par.find('input[name="product_options[PCB_SOLDERMASK_COLOR]"]');
	var silkscreen = par.find('input[name="product_options[PCB_SILKSCREEN_LEGEND]"]');
	var silkscreen_color = par.find('input[name="product_options[PCB_SILKSCREEN_LEGEND_COLOR]"]');
	var copper_inner = par.find('input[name="product_options[PCB_COPPER_WEIGHT_INNER]"]');
	var thickness = par.find('input[name="product_options[PCB_THICKNESS]"]');
	var surface = par.find('input[name="product_options[PCB_SURFACE_FINISH]"]');
	var route = par.find('input[name="product_options[PCB_ROUTE_PROCESS]"]');
	var lead = par.find('input[name="product_options[PCB_LEAD_TIME]"]');
	var panel = par.find('input[name="product_options[PCB_PANEL]"]');
	if (DEFAULT_CURRY_UNIT=='inch') {
		var minS = 0.393,maxS = 19.68,routeS = 2.17;
	}else{
		var minS = 10,maxS = 500,routeS = 55;
	};
	var error_t = 'min: '+minS+DEFAULT_CURRY_UNIT+', max: '+maxS+DEFAULT_CURRY_UNIT+'';
	w.parents('.quo-box').find('.error').text(error_t);
	_this.addValidate(w,'custom[number],min['+minS+'],max['+maxS+']',true);
	_this.addValidate(h,'custom[number],min['+minS+'],max['+maxS+']',true);
	_this.addValidate(q,'custom[number],min[1]',true);
	_this.addValidate(p,'minSize[1]',true);

	_this.singleHide(plt);
	_this.singleHide(pr);
	_this.singleHide(prd);

	_this.singleHide(gfn);
	_this.singleHide(gfc);
	_this.singleHide(bbt);

	_this.addValidate(q,'custom[number],min[1]',true);
	_this.addValidate(p,'minSize[1]',true);

	if (v == 4 || v == 6 || v == 8) {
		$('#no_prototypeLayerModal').trigger('click');
		// 在客户选择4/6/8层时，请将Inner layer Copper Thickness选项默认为0.5oz，并将1oz和2oz设置为不可选选项。
		// 请在2016.3.14 16.00前安排上线
		_this.triggerPrice(copper_inner, 1);
		_this.optionFuc(copper_inner,1,'hide');
		_this.optionFuc(copper_inner,3,'hide');
	}

	//6.24 LeadTime  新关联
	// 初始化
	leadTimeFuc(state1_1,state1_2,state1_3,state1_4);
	w.keyup(function(event) {
		leadTimeFuc(state1_1,state1_2,state1_3,state1_4);
	});
	h.keyup(function(event) {
		leadTimeFuc(state1_1,state1_2,state1_3,state1_4);
	});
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

	/*
	当layer为4时，thickness选项0.4mm不可用；当layer为6时，
	thickness选项0.6mm不可用；当layer为8时，thickness选项0.8mm不可用。
	*/ 
	if (v==4||v==6||v==8) {
		_this.optionFuc(thickness,2,'hide');
		if (v == 6 || v == 8) _this.optionFuc(thickness, 3,'hide');
	}else if(v==1){
		var s_v = solder.siblings('ul').find('li').eq(1).attr('data-value');
		var s_t = solder.siblings('ul').find('li').eq(1).html();

		_this.optionFuc(thickness,2,'hide');
		solder.val(s_v);
		solder.siblings('.show-text').text(s_t);
		_this.optionFuc(solder,1,'hide');
		_this.optionFuc(silkscreen,3,'hide');
	};

	/*
	询价时禁止soldermask 和 silkscreen legend 除开 as per the file
	*/
	_this.triggerPrice(solder,3)
	_this.triggerPrice(silkscreen,3)

	_this.optionFuc(solder,1,'hide');
	_this.optionFuc(solder,2,'hide');
	_this.optionFuc(solder,3,'hide');
	_this.optionFuc(silkscreen,1,'hide');
	_this.optionFuc(silkscreen,2,'hide');
	_this.optionFuc(silkscreen,3,'hide');
	// if (v == 1) {
	// 	_this.triggerPrice(solder,1);
	// 	_this.optionFuc(solder,1,'hide');
	// 	_this.optionFuc(solder,2,'show');
	// 	_this.optionFuc(solder,3,'hide');
	// 	_this.optionFuc(solder,4,'hide');
	// }
	/*
	当Board Size (width)和Board Size (height)的数值小于55mm时，
	选项“V-scoring/V-groove”不可用
	*/ 
	w.blur(function(event) {
		if (type.val() != 1) {
			whRoutFuc()
		};
	});
	h.blur(function(event) {
		if (type.val() != 1) {
			whRoutFuc()
		};
	});
	function whRoutFuc(){
		var w_v = w.val(); 
    var h_v = h.val();
		if (w_v&&h_v&&w_v<routeS&&h_v<routeS) {
			_this.triggerPrice(route,2)
			_this.optionFuc(route,2,'hide');
			_this.optionFuc(route,1,'hide');
		}else{
      _this.triggerPrice(route,1)
			_this.optionFuc(route,2,'show');
			_this.optionFuc(route,1,'hide');
		};
	}
	/*
	当规格结果为这三个panel选项时，才显示以下蓝色背景字段
	*/
	type.click(function() {
		var v = $(this).val();
		if (v!=1) {
      changeSizeName(true)
      route.parents('.nice-select').addClass('option-error');
			_this.defaults.$State_2.slideDown(function(){
        $(this).css('overflow', 'visible');
      });
			_this.triggerPrice(panel,1)
			_this.triggerPrice(route,1)
			 whRoutFuc();
		}else{
			var s =  _this.defaults.$State_2.find('input');
			$.each(s, function(i) {
				_this.singleReset(s.eq(i))
			});
			changeSizeName(false)
			_this.defaults.$State_2.slideUp();
			_this.triggerPrice(panel,0)
		};
	});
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
	2015/10/14:
	当Thickness (Finished Board)结果为0.4mm和0.6mm时，Surface Finish改为ENIG -Electroless Nickle/Immersion Gold - RoHS 
	*/
	_this.changeFuc(thickness,function(v,t){
		/*
		标准板，当thickness（finished board）选择结果小于等于0.5mm时，出现对话框提示
		当规格“Thickness (Finished Board)”结果为0.5mm
		0.6mm时，该规格的选项“HASL -Hot Air Solder Leveling ”
		和“Lead Free HASL - RoHS”不可用；
		*/ 
		//console.log(parseFloat(t), factorUnit(t), factorUnit('0.6 mm'))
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
	})

	/*
	添加初始warm内容
	*/ 
	var solder_txt = 'No solderstop bridge between the IC pads for prototype boards, you can check the further details by clicking the "learn more" on the head of this page.';
	var silkscreen_txt = 'The silkscreen legend with line width smaller than 6mil, height smaller than 1mm, would be fuzzy after finished.';
	// 有没cookie则添加warm内容
	if (!$.cookie('prototypePCB_warm')) {
		_this.addWarm(solder.parents('.quo-box'),solder_txt);
		_this.addWarm(silkscreen.parents('.quo-box'),silkscreen_txt);
		warmFuc();
	};
	function warmFuc(){
    	var t = $('.warm');
    	t.hide();
    	// 第一次显示
    	if (!$.cookie('prototypePCB_warm')) {
    		t.eq(0).show();
    	};
    	var c = t.find('.warm-check');
    	c.click(function(event) {
    		$(this).parents('.warm').fadeOut();
    	});
    	$.each(t, function(i) {
    		if ((i+1) == t.length) return;
    		var c = t.eq(i).find('.warm-check');
    		c.click(function(event) {
    			t.eq(i+1).show();
    		});
    	});
    	//最后一个关闭按钮添加cookie
    	$('.warm:last').find('.warm-check').click(function(event) {
    		$.cookie('prototypePCB_warm',true);
    	});
    }
	

	var t_t = 'Laser stencil:',
		t_s = 'Order together with laser stencil'
	_this.defaults.$laserStencilTagTxt.text(t_t);
	_this.defaults.$laserStencilTxt.text(t_s);

	$('#app-box').find('.option-error').removeClass('option-error');
};

var $btn = $('#pay_btn');
$btn.click(function(event) {
	goToCart();
});
function goToCart() {
	disablePayment();
	var t = $('#app-form').validationEngine('validate');
	var isRadio = $('input[type="radio"][name="product_options[PCB_BOARD_TYPE]"]');
	var type = $('input[name="product_options[PCB_BOARD_TYPE]"]:checked');
  var fileName = $('input[name="PCB_SPECS_FILE"]').val();
	if (!isRadio.length && $('input[name="product_options[PCB_BOARD_TYPE]"]').val() == 'none') {
		$('input[name="product_options[PCB_BOARD_TYPE]"]').parents('.nice-select').addClass('option-error');
	}else if(!isRadio.length) {
		$('input[name="product_options[PCB_BOARD_TYPE]"]').parents('.nice-select').removeClass('option-error');
	}
	if(!type.length) {
		$('input[name="product_options[PCB_BOARD_TYPE]"]').parent().addClass('option-error');
	}else{
		$('input[name="product_options[PCB_BOARD_TYPE]"]').parent().removeClass('option-error');
  }
  if(!fileName){
    $('input[name="download"]').parents('.quote-upload-file ').addClass('red-border');
    $('html,body').animate({scrollTop: 0});
  }else{
    $('input[name="download"]').parents('.quote-upload-file ').removeClass('red-border');
  }

	if (t) {
    if( isRadio.length > 0 && !type.length ) return;
    if(!fileName) return false
    if($('.pcb-total-price-num').html() == '0.00'){
      standardPCB.getPrice()
      return
    } 

		if ($('#loaderImage').is(':visible')||$('#app-box').find('.option-error').length>0) {
			return false; 
		}else{
			validateUserStatus();
		}
	}else{
    console.log(t)
		flag_ajax_switch = true;
	};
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
			activePayment();
		};
	})
	.fail(function() {
		allAjaxFuc();
	})
};

function pageUI(){
	var $form = $('#app-form');
	var $btn = $('#pay_btn');
    var _isAjaxIpt = '<input type="hidden" name="is_ajax" value="true" />';
    var _img = '<img src="/Public/Home/images/load/add_cart_btn_loading.gif" style="position:relative; top:-2px;" />';
    
    $btn
    	.append(_img)
    $form.append(_isAjaxIpt);
	$.ajax({
		url: '/cart/add',
		type: 'POST',
		dataType: 'json',
		data: $form.serialize(),
	})
	.done(function(data) {
		if (data.status) {
			$('#no-cart-message-box').trigger('click');
			if (!$('#shop-total').text()) {
        $('#shop-total').show().text(1)
			}else{
        $('#shop-total').text($('#shop-total').text()*1+1)
      }
		}
		$btn.find('img').remove()
	})
	.fail(function(err) {
		console.log(err);
	})
	
}
// 关闭添加购物车信息弹层

function closeCartMessageModal(){
	$('#cart-message-box .close-reveal-modal').trigger('click');
}
function rebuildMainApp(){
	location.reload() 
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
		var c = $('.laser-option').find('form').find('input').clone();
		$('#app-form').find('.laser-hide-box').append(c);
	};
}
// 切换时关闭更多选项
function advancedaSwitch(tag){
	if (tag) {
		$('.advance-title').hide();
	}else{
		$('.advance-title').show();
	};
	$('.hide-option-box').hide()
}
// 询价顶部说明文字轮换
function topAlertTxt(x){
    var t = $('.hd').find('li');
    var c = $('.alert-container').find('div');
    $.each(t, function(i) {
        t.eq(i).click(function(event) {
            c.eq(i).show().siblings().hide();
        });
    });
    if (x) {
    	c.eq(x).show().siblings().hide();
    };
}
// 右侧购物车位置
function cartPos(num){
	var c = $('.cart-shop');
	var s = $('.slideTxtBox').height()+$('.alert-container').height();
	var l =(num)?num:s+24;
	c.css('top', l);
}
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
      $('.matirx_load').fadeIn(150,function(){
        console.log(1)

      });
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
		$price_matrix_td.removeClass('active');
		$(this).addClass('active');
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
        standardPCB.getPrice()
			});
		};
	}
};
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
function loaderPrice(){
	clearTimeout(_t_price);
	$('#pcb-total-price').show();
	$('#loaderImage').hide();
}
function longerDate(t){
	PART_NUMBER = '';
	BOARD_SIZE_W = '';
	BOARD_SIZE_H = '';
	QUANTITY = (t)?5:'';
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
		$('.print-title-name').text('Prototyp PCB Angebot');
		$('.print-matrix').hide();
		$('.print-content').find('.print-matirx-loading').hide();
	}else{
		$('.print-title-mask').show();
		$('.print-matrix').show();
		$('.print-title-name').text('Standard-PCB-Angebot');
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
    data: data,
    xhrFields: {withCredentials: true},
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


autoPiexlScreen();

$(window).resize(function(event) {
	autoPiexlScreen()
});

function autoPiexlScreen(){
	var $box = $('#small-screen-box');
	$('.cart-shop').removeAttr('style');
	if ($(window).width() < 1580) {
		$box.width($(window).width() - 350).addClass('isSmallScreen')
	}else {
		$box.width(1200).removeClass('isSmallScreen');
	}
}