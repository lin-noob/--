var isReorder = postData !== null
var initReorder = false
var defaultType = isReorder ? getReorderType() : 20000003
var quote_id = window.location.href.indexOf('id') > -1 ? window.location.href.split('id/')[1] : null;
var BaseConfig = {
	productUrl: '/product/',
	validateOptions: ['PCB_PART_NUMBER', 'PCB_QUANTITY', 'PCB_BOARD_SIZE_W'],
	otherOptions: {
		'20000003': ['PCB_TYPE', 'PCB_MATERIAL_LAYERS', 'PCB_THICKNESS', 'PCB_COPPER_WEIGHT', 'PCB_OUTER_LAYER', 'PCB_INNER_LAYER', 'PCB_SOLDERMASK_COLOR'],
		'20000004': ['PCB_TYPE', 'PCB_MATERIAL_LAYERS', 'PCB_MAT_DETAIL', 'PCB_THICKNESS', 'PCB_COPPER_WEIGHT', 'PCB_OUTER_LAYER', 'PCB_INNER_LAYER', 'PCB_SOLDERMASK_COLOR'],
		'20000005': ['PCB_TYPE', 'PCB_MATERIAL_LAYERS', 'PCB_THICKNESS', 'PCB_SURFACE_FINISH', 'PCB_COPPER_WEIGHT','PCB_OUTER_LAYER', 'PCB_INNER_LAYER', 'PCB_SOLDERMASK_COLOR'],
		'20000006': ['PCB_TYPE', 'PCB_MATERIAL_LAYERS', 'PCB_MATERIAL_DETAILS', 'PCB_SURFACE_FINISH', 'PCB_THICKNESS', 'PCB_COPPER_WEIGHT', 'PCB_OUTER_LAYER', 'PCB_INNER_LAYER', 'PCB_SOLDERMASK_COLOR'],
		'20000020': ['PCB_TYPE', 'PCB_MATERIAL_LAYERS', 'PCB_THICKNESS', 'PCB_COPPER_WEIGHT', 'PCB_OUTER_LAYER', 'PCB_INNER_LAYER', 'PCB_SOLDERMASK_COLOR'],
	}
}
var currency = {
    sign: '$',
    conversion_rate: 1
}
var sizeMin = UserStatus.unit == 'mm' ? 3 : 0.08,
    sizeMax = UserStatus.unit == 'mm' ? 1200 : 47.24

var RegObject = {
	email: /^[A-Za-z\d]+([-_.][A-Za-z\d]+)*@([A-Za-z\d]+[-.])+[A-Za-z\d]{2,9}$/,
    intNumber: /^[0-9]*[1-9][0-9]*$/,
    number: /^[+]{0,1}(\d+)$|^[+]{0,1}(\d+\.\d+)$/,
    size: /^\d+(\.\d+)?$/,
    require: /^[.\n]+$/
}

var Main = {
	delimiters: ['$[', ']$'],
	data() {
		return {
			fetching: true,
			quote_id: quote_id,
			reorder: isReorder,
			type: defaultType,
			layer: 1,
			partNumber: '',
			width: '',
			length: '',
			quantity: [
				{ value: 10 },
			],
			otherFiles: [
                { title: 'PCB File', name: 'bom_file', value: '', text: '', status: 0, process: 0 , require: true}
            ],
			note: '',
			email: UserStatus.email || '',
			pcbOptions: [],
			pageLoading: false,
			submiting: false,
			size: {
				sign: UserStatus.unit,
				min: sizeMin,
				max: sizeMax
			},
			currency: {
				sign: currency.sign,
			},
      pcbRate: '',
      userName:UserStatus.username || '',
      phone:UserStatus.phone || '',
      company:UserStatus.company || '',

      country:UserStatus.country || '',
      countryList:[],
      country_state:UserStatus.state || '',
      country_stateList:'',
      ctAdd : 0,
      quoteBarFixed:false
		}
	},
	created() {
		console.log('starting app')
    this.fetchProduct(this.type, true)
    this.getCountry()
  },
  mounted(){
    this.$nextTick(()=>{
      window.addEventListener('scroll',this.handleScroll);   
     })
  },
  destroyed(){
    window.removeEventListener('scroll', this.handleScroll);
  },
	methods: {
    handleScroll(){
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop
      var offsetTop = document.querySelector('#small-screen-box').offsetTop
      var offsetHeight = document.querySelector('#small-screen-box').offsetHeight
      var offsetShopHeight = document.querySelector('.shop').offsetHeight
      if (scrollTop > offsetTop) {
        this.quoteBarFixed = true
        if( (offsetTop*1+offsetHeight*1-offsetShopHeight-scrollTop)<0 ){
          var top = offsetTop*1+offsetHeight*1-offsetShopHeight-scrollTop
          $('.shop').css("top",top+'px')
        }else{
          $('.shop').css("top",'0')
        }
      }else {
        this.quoteBarFixed = false
      }
      
    },
		validate(e, value, ruleName) {
			var $el = $(e.target)
			var result = true
			var key = $el.data('name')
			if (key == 'PCB_MATERIAL_LAYERS') {
				ruleName = 'intNumber'
			}

			if (key == 'PCB_THICKNESS' || key == 'PCB_COPPER_WEIGHT' || key == 'PCB_OUTER_LAYER' || key == 'PCB_INNER_LAYER') {
				ruleName = 'number'
			}

			if (!ruleName) {
				if (!value || !value.trim().length) result = false
			} else {
				if (!RegObject[ruleName].test(value)) {
					result = false
				}
			}
			
			if (result) {
				$el.removeClass('error-option')
			} else {
				$el.addClass('error-option')
			}

		},
		fetchProduct(id, isInit) {
			var that = this
			this.fetching = true
			$.get(BaseConfig.productUrl + id, function(res) {
				if (!that.pcbRate.length) {
					$.get('//api.pcbcart.com/config/rate', r => {
						r.forEach(_r => {
							if (_r.name == 'RMB') that.pcbRate = _r.rate
						})
					}, 'JSONP')
				}
				if (isInit) {
					that.pcbOptions = processInitResponse(res, id, isInit)
				} else {
					var c = {}
					c['PCB_PART_NUMBER'] = that.pcbOptions['PCB_PART_NUMBER']
					c['PCB_QUANTITY'] = that.pcbOptions['PCB_QUANTITY']
					c['PCB_TYPE'] = that.pcbOptions['PCB_TYPE']
					that.pcbOptions = Object.assign( c, processInitResponse(res, id, isInit))
				}
				if (isReorder && !initReorder) reorderModule(that)
				setTimeout(function(){
                    that.fetching = false
                    that.$nextTick(function() {
						relationEvent(that)
					})
                }, 1000)
      }, 'JSONP');
    },
    getCountry(){
      for( var key in countries){
        let {country,country_code,data} = countries[key]
        this.countryList.push({country,country_code,data})
      }
      this.countryList.map((item,i)=>{
        if(item.country_code == this.country && item.data.length != 0){
          this.country_stateList = item.data
        if(!this.country_state){
            this.ctAdd++  
        }                         
        }
      })
    },
		optionSelect(key, j) {
			var op = this.pcbOptions[key]
			var {option, option_id} = op.options[j]
			op.defaultValue = option_id
			op.defaultText = option

			relationEvent(this)

			if (op.isFetch) {
				this.fetchProduct( 20000000 + option_id * 1, false)
			}
		},
		otherSelect(e, key) {
			var op = this.pcbOptions[key]
			var name = op.name
			var that = this

			op.defaultValue = ''
			op.defaultText = 'Other'

			if (op.name === 'PCB_TYPE') {
				this.type = 20000020
				this.fetchProduct( 20000020, false)
			} else {
				op.defaultValue = ''
				op.defaultText = 'Other'
			}

			this.$nextTick(function() {
				$(e.target).parents('.option-box').find('[type="text"]').focus()
			})
    },
    countryCg(){
      this.ctAdd = 0
      this.country_state = ''
      this.country_stateList = ''
      $('.country_load').removeClass('error-option')
      this.countryList.map((item,i)=>{
        if(item.country_code == this.country && item.data.length != 0){
          this.country_stateList = item.data
          this.ctAdd++
        }
      })    
    },
    country_stateCg(){
      this.ctAdd = 0
      $('.country_state_load').removeClass('error-option')
    },
		addQuantityIpt() {
            if(this.quantity.length == 6 ) return;
            var new_quantity = {value: ''};
            this.quantity.push(new_quantity);
    },
    removeQuantityIpt(i) {
        this.quantity.splice(i, 1);
    },
    addOtherFile(){
        if(this.otherFiles.length == 4) return;
        let new_otherFile = {title: 'Other File', status: 0, name: 'bom_file' + (this.otherFiles.length), value: '', process: 0, require: false}
        this.otherFiles.push(new_otherFile)
    },
    removeOtherFile(e,i) {
      var $par = $(e.target).parents('.quote-upload-file');
      $par.find('[type="file"]').val('');
      this.otherFiles[i].status = 0;
      this.otherFiles[i].process = 0;
      this.otherFiles[i].value = '';
      this.otherFiles[i].text = '';
      this.otherFiles[i].title = 'PCB File';
    },
    uploadFile(e, i) {
        var el = e.target;
        if (!check_file($(el)[0])) return
        var files = this.otherFiles[i];
        var _url = '/file/upload'
        if(!el.value) return;
        $(el).wrap('<form></form>')
        var form = $(el).parent('form')
        var formdata = new FormData(form[0])
        $(el).unwrap()
        $.ajax({
            url: _url,
            type: "POST",
            data: formdata,
            processData: false, // 不处理数据
            contentType: false,
            xhr: function() {
                var xhr = $.ajaxSettings.xhr();
                if(xhr.upload) {
                    xhr.upload.addEventListener('progress', function(evt){
                        files.status = 1
                        var loaded = evt.loaded;     //已经上传大小情况 
                        var tot = evt.total;      //附件总大小 
                        var per = Math.floor(100 * loaded / tot);  //已经上传的百分比 
                        files.process = per;
                        // files.text = `(${files.process}%)uploading file...`;
                    }, false);
                    return xhr;
                }
            }
        })
        .done(function (res) {
            if (res.status == 1) {
                $(el).siblings('input[type="text"]').removeClass('error-option')
                files.status = 1
                files.value = res.data
                files.text = res.info
            } else {
                files.status = 0
                files.value = ''
                files.text = res.info
                files.title = res.info
            }
        })  
        .error(function (err) {  
            files.status = 2
            files.value = ''
            files.text = '服务器出错, 请稍后再试'
        })

    },
    validateApp() {
      return this.validateAppForm()
    },
    validateAppForm() {
      var $ipts = $('#appForm input[class*="required"]'),
          _errorIps = [];
  
      $ipts.each(function(index, el) {
          singleValidate($(el));
          if($(el).parent().hasClass('error-option') || $(el).hasClass('error-option') ) _errorIps.push($(el));
      });
  
      if(!this.country){         
        $('.country_load').addClass('error-option') 
        _errorIps.push($('.country_load'))                   
      } 
      if(this.ctAdd){
        $('.country_state_load').addClass('error-option')
        if(!this.country_state) _errorIps.push($('.country_state_load'))  
      }
  
  
      if(_errorIps.length > 0) {
          $('html,body').animate({scrollTop: _errorIps[0].offset().top - 40});
          return false;
      }
      return true;
    },  

    submit() {
      if (!this.validateApp()) return false
      if (this.submiting) return
      this.submiting = true
          var that = this
          if (!WINDOW_USER_INFO) {
            $.get('/user/apiCheckUsername', { username: this.email }, function(res) {
              if(UserStatus.islogin) {
                  that.submitForm()
              }else {
                  if(res.status) {
                      that.submitForm()
                  }else {
                    that.submiting = false
                      $('#login-btn-top').trigger('click', $('input[name="email"]').val())
                  }
              }
            })
          } else {
            that.submitForm()
          }
    },
    submitForm() {
      var data = processFormdata('#appForm')
      var that = this
      $.ajax({
        url: '/assembly/quote',
        type: 'POST',
        xhrFields: {
            withCredentials: true
        },
        crossDomain: true,
        data: data
    })
    .done(function(res) {
        if(res.status) {
            $('.modal-mask').data('quote_id', res.data.quote_id)
            window.location.href = '/pcb-quote-success.html?quote_id=' + $('.modal-mask').data('quote_id');
        }
        
    })
    .fail(function(err) {
      that.submiting = false
        if(confirm('服务器无反应,请稍后再试')) {
            window.location.reload();
        }
        console.log("submitForm error:", err);
    })
    }
	}
}

var Ctor = Vue.extend(Main)
var vm = new Ctor().$mount('#appForm')

function processFormdata(form) {
	var $form = $(form)
	// $form.find('input[data-name]').each(function(index, el) {
	// 	var textVal = $(el).parents('.option').find('input[name*="text"]').val()
	// 	var val = $(el).parents('.option').find('input[name*="value"]').val()
	// 	$(el).parents('.option').find('input[name*="text"]').val(textVal + ' ' + val)
	// })
	return $form.serialize()
}

function relationEvent(context) {
	if (context.pcbOptions['PCB_BOARD_TYPE'].defaultValue == 1) {
		context.pcbOptions['PCB_BOARD_SIZE_W'].text = 'Board Size'
	} else {
		context.pcbOptions['PCB_BOARD_SIZE_W'].text = 'Panel Size'
	}

	if (context.pcbOptions.hasOwnProperty('PCB_STIFFENER')) {
        if (context.pcbOptions['PCB_STIFFENER'].defaultValue == 1) {
            context.pcbOptions['PCB_PI_FR4'].hidden = true
            context.pcbOptions['PCB_STIFFENER_THICKNESS'].hidden = true
        } else {
            context.pcbOptions['PCB_PI_FR4'].hidden = false
            context.pcbOptions['PCB_STIFFENER_THICKNESS'].hidden = false
        }
    }

	if (context.pcbOptions['PCB_MATERIAL_LAYERS'].defaultValue > 2 
		|| context.pcbOptions['PCB_MATERIAL_LAYERS'].defaultText === 'Other') {
		context.pcbOptions['PCB_COPPER_WEIGHT'].hidden = true
		if (context.pcbOptions.hasOwnProperty('PCB_INNER_LAYER')) context.pcbOptions['PCB_INNER_LAYER'].hidden = false
		if (context.pcbOptions.hasOwnProperty('PCB_OUTER_LAYER')) context.pcbOptions['PCB_OUTER_LAYER'].hidden = false
	} else {
		context.pcbOptions['PCB_COPPER_WEIGHT'].hidden = false
		if (context.pcbOptions.hasOwnProperty('PCB_INNER_LAYER')) context.pcbOptions['PCB_INNER_LAYER'].hidden = true
		if (context.pcbOptions.hasOwnProperty('PCB_OUTER_LAYER')) context.pcbOptions['PCB_OUTER_LAYER'].hidden = true
	}
}

function processInitResponse(res, id, isInit) {
	var options = [],
		result = {},
		op = {}
	for (var key in res) {
		if (key != 'hidden' && Object.prototype.toString.call(res[key]) == '[object Array]') {
			options = options.concat(res[key])
		}
	}

	isInit && prefixOptions(options)
	options.forEach(option => {
		op = {
			isColor: option.isColorOption,
			hidden: false,
			text: option.opttext,
			title: option.notice,
			name: option.optclass,
			type: option.opttype,
		}
		if (op.name == 'PCB_PI_FR4' || op.name == 'PCB_STIFFENER_THICKNESS') {
			op.hiddenLabel = true
		}

		if (op.name == 'PCB_THICKNESS' || op.name == 'PCB_COPPER_WEIGHT' || op.name == 'PCB_OUTER_LAYER' || op.name == 'PCB_INNER_LAYER') {
            op.sign = option.options[0].option.split(' ')[1] || ''
            op.validateType = 'number'
        }

        if (op.text == 'Layers') {
        	op.validateType = 'number'
        }

		if (op.type == 'SelectBox') {
			op.options = option.options,
			op.defaultValue = option.options[0].option_id
			op.defaultText = option.options[0].option
			if ( BaseConfig.otherOptions[id.toString()].indexOf(op.name) > -1 ) {
				op.isOther = true
			}
			if (op.name == 'PCB_TYPE') {
				op.isFetch = true
			}
		} 
		if (op.type == 'Text') {
			op.defaultValue = ''
			if (op.name === 'PCB_BOARD_SIZE_H') {
				op.hidden = true
			}
			if (op.name === 'PCB_BOARD_SIZE_W') {
				op.text = 'Board Size'
			}
			if (BaseConfig.validateOptions.indexOf(op.name) > -1) {
				op.validate = true
			}
		}
		result[option.optclass] = op
	})

	return result
}

function prefixOptions(result) {
	var partNumber = {
		isColorOption: false,
		opttext: 'Part Number',
		notice: 'The name of your PCB to identify your PCB, it will be displayed on quote or your order',
		optclass: 'PCB_PART_NUMBER',
		opttype: 'Text'
	}
	var quantity = {
		isColorOption: false,
		opttext: 'Quantity',
		notice: 'Pcb quantity',
		optclass: 'PCB_QUANTITY',
		opttype: 'Text'
	}
	var type = {
		isColorOption: false,
        notice: 'Choose pcb type',
        optclass: 'PCB_TYPE',
        opttext: 'PCB Type',
        opttype: 'SelectBox',
        options: [
        {
            option_id: 3,
            option: 'Flexible PCB'
        }, {
            option_id: 4,
            option: 'Flex-rigid PCB'
        }, 
        {
            option_id: 5,
            option: 'Aluminum'
        }, 
        {
            option_id: 6,
            option: 'Rogers'
        }]
	}
	result.unshift(type)
	result.unshift(quantity)
	result.unshift(partNumber)
}

function singleValidate(el) {
    var _mailReg = /^[A-Za-z\d]+([-_.][A-Za-z\d]+)*@([A-Za-z\d]+[-.])+[A-Za-z\d]{2,9}$/,
        _intNumberReg = /^[0-9]*[1-9][0-9]*$/,
        _numberReg = /^[+]{0,1}(\d+)$|^[+]{0,1}(\d+\.\d+)$/;

    var $el = el;
    var _type = $el.attr('class');

    if($el.val().trim().length == 0) {
      if($el.is('[type="hidden"]')) {
          $el.parent().addClass('error-option')
      }else {
          $el.addClass('error-option')
      }
      return 
    }else {
        $el.removeClass('error-option')
    }

    if(_type.indexOf('int') > -1) {
        if(!_intNumberReg.test($el.val())) {
            $el.addClass('error-option')
        }else {
            $el.removeClass('error-option')
        }
        return;
    }
    
    if(_type.indexOf('number') > -1) {
        if(!_numberReg.test($el.val())) {
            $el.addClass('error-option')
        }else {
            $el.removeClass('error-option')
        }

        return
    }
  
    if(_type.indexOf('email') > -1) {
        if(!_mailReg.test($el.val())) {
            $el.addClass('error-option')
        }else {
            $el.removeClass('error-option')
        }
        return;
    }

    if($el.val().trim() == '') {
        if($el.is('input[type="hidden"]')) {
            $el.parent().addClass('error-option')
        }else {
            $el.addClass('error-option');
        }
    }else {
        if($el.is('input[type="hidden"]')) {
            $el.parent().removeClass('error-option')
        }else {
            $el.removeClass('error-option');
        }
    }
}

var checkModalLoginTimer;
checkModalLogin();
function checkModalLogin() {
    if(UserStatus.islogin) return;
    checkModalLoginTimer = setInterval(function(){
        if(WINDOW_USER_INFO) {
            clearInterval(checkModalLoginTimer);
            UserStatus = {
                islogin: true,
                unit: WINDOW_USER_INFO.dimension
            }
            $('#login-box .close-reveal-modal').trigger('click');
            var _email = $.cookie('pcbcart_uid') || '';
            if(!$('input[name="email"]').val().trim().length) $('input[name="email"]').val(_email);
            setTimeout(function(){
                $('.submit-quote').trigger('click');
            }, 1000)
        }
    }, 500)
}

optionTips();

function optionTips() {
    var _timer;
    $('body').on('mouseenter', 'span[data-title]', function(event) {
        event.preventDefault();
        var _text = $(this).data('title'),
            $p = $(this).parents('.option'),
            _html = '<div class="option-tips">'+_text+'</div>';
        $p.append(_html);
    });

    $('body').on('mouseleave', 'span[data-title]', function(event) {
        event.preventDefault();
        var $p = $(this).parents('.option');
        _timer = setTimeout(function(){
            $p.find('.option-tips').fadeOut(200, function(){
                $(this).remove();
            });
        }, 0)
    });

    $('body').on('mousemove', '.option-tips', function(event) {
        event.preventDefault();
        var $p = $(this).parents('.option');
        clearTimeout(_timer);
    });

    $('body').on('mouseleave', '.option-tips', function(event) {
        event.preventDefault();
        var $p = $(this).parents('.option');
        _timer = setTimeout(function(){
            $p.find('.option-tips').fadeOut(200, function(){
                $(this).remove();
            });
        }, 0)
    });
}

function getReorderType() {
	if (postData.product_options['PCB_TYPE'].text.indexOf('Other') > -1) {
        postData.product_options['PCB_TYPE'].text = 'Other'
    }
	if (postData.product_options['PCB_TYPE'].text == 'Other' || isNaN(postData.product_options['PCB_TYPE'].value * 1) ) {
		return 20000020
	} else {
		return postData.product_options['PCB_TYPE'].value * 1 + 20000000
	}
}

function reorderModule(context) {
	if(postData.unit != UserStatus.unit) reorderUnitNotSame();
	initReorder = true
	$.each(postData.product_options, function(reorderKey, reorderOption) {
		if (reorderOption.hasOwnProperty('text') && reorderOption.text.indexOf('Other') > -1) {
			reorderOption.text = 'Other'
		}
		$.each(context.pcbOptions, function(key, option) {
			if (key == reorderKey) {
				option.defaultValue = reorderOption.value
				if (option.hasOwnProperty('text')) option.defaultText = reorderOption.text
			}
		});
  })
  if(postFiles){
    $.each(postFiles, function(key, val) {
          if (key == 'bom_file' && val.hasOwnProperty('id')) {
              context.otherFiles[0].status = 1
              context.otherFiles[0].value = val.code
              context.otherFiles[0].text = val.name
              context.otherFiles[0].process = "100"
          }
          if (key == 'bom_file1' && val.hasOwnProperty('id') ) {
              context.otherFiles[1].status = 1
              context.otherFiles[1].value = val.code
              context.otherFiles[1].text = val.name
              context.otherFiles[1].process = "100"
          }
          if (key == 'bom_file2' && val.hasOwnProperty('id') ) {
              context.otherFiles[2].status = 1
              context.otherFiles[2].value = val.code
              context.otherFiles[2].text = val.name
              context.otherFiles[2].process = "100"
          }
          if (key == 'bom_file3'  && val.hasOwnProperty('id') ) {
              context.otherFiles[3].status = 1
              context.otherFiles[3].value = val.code
              context.otherFiles[3].text = val.name
              context.otherFiles[3].process = "100"
          }
    });
  }
	context.quantity = postData.quantity.map(function(index, elem) {
		return {value: index}
	})
	context.partNumber = postData.bom_name
	context.email = postData.email || UserStatus.email
  context.note = postData.notes

  context.username = postData.username
  context.phone = postData.phone
  context.company = postData.company
  context.country = postData.country || UserStatus.country
  context.country_state =  postData.country_state || UserStatus.state

  context.width = postData.product_options['PCB_BOARD_SIZE_W'].value
  context.length = postData.product_options['PCB_BOARD_SIZE_H'].value

}

function reorderUnitNotSame() {
    // DigitQuote.$submitBtn.addClass('disabled');
    var html = 'Your current default units '+UserStatus.unit+',Cannot calculate the price accurately,Please modify the default unit after the Requote,to <a target="_blank" href="/profile/modify.html?type=1"><b>modify</b></a>.'
    $('.modal-mask').addClass('err active').find('.text').html(html)
}

function check_file(obj) {
	var file_limits = ['zip', 'rar','xls' ,'csv','xlsx']
	var ext = obj.value.substr(obj.value.lastIndexOf('.') + 1).toLowerCase()
  var accept = true
  	$.each(file_limits, function(i, el) {
		if (el == ext) {
			accept = false
		}
  })
	if (accept) {
    $(obj).parents(".quote-upload-file").addClass('error-option').find('.texts').text('Incorrect format')
    $(obj).parents(".quote-upload-file").find('input[type="file"]').val('')
    $(obj).parents(".quote-upload-file").find('input[type="file"]').attr('title','')
    $(obj).parents(".quote-upload-file").find('input[type="hidden"]').val('')
		return false
	}
	return true
}