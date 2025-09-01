var stencilSideChange = true
Vue.filter('capitalize', function (value) {
  if (!value) return ''
  value = value.toString()
  return value.charAt(0).toUpperCase() + value.slice(1)
})
var Main = {
	delimiters: ['$[', ']$'],
	data() {
		return {
			pageLoading: true,
			submiting: false,
			submitOk: false,
			userOptions: {
				currency: '$',
				dimension: 'mm'
			},
      options: [],
      otherFiles:{ name: 'stencil_file', value: '', text: 'Upload Gerber File', status: 0, process: 0 , require: true},
      clearShow:true
		}
	},
	created() {
		var that = this
		$.ajax({
			url: '/product/100001',
			dataType: 'JSONP'
		})
		.done(function(res) {
			res = processResponse(res)
			that.userOptions = res.userOptions
			that.options = res.block1
			that.$nextTick(function() {
				that.validatePartNumber()
			})
			that.pageLoading = false
		})
		.fail(function() {
			console.log("error");
		})

		document.onclick = function(e) {
			that.selectAllHide()
		}
	},
	computed: {
		size() {
			if (!this.options.length) return 0
			var framework = this.options[2].text === 'Framework'
			var size = framework ? this.options[4].text : this.options[3].text
			return size
		},
		price() {
			if (!this.options.length) return 0
			var framework = this.options[2].text === 'Framework'
			var price = framework ? this.options[4].value : this.options[3].value
			return parseFloat(price)
		},
		quantity() {
			if (!this.options.length) return 0
			var value = this.options[1].value
			var qtyReg = /^[0-9]*[1-9][0-9]*$/
			if (!qtyReg.test(value)) {
				return 0
			}
			return parseFloat(value || 0)
		},
		total() {
			return (this.price * this.quantity).toFixed(2)
		}
	},
	methods: {
		selectAllHide() {
			this.options.forEach(function(el) {
				el.open = false
			})
		},
		selectOpen(i, e) {
			this.options.forEach(function(el, j) {
				if (i == j) {
					el.open = !el.open
				} else {
					el.open = false
				}
			})
			e.stopPropagation();
		},
		selectClick(i, j, e) {
			var type = this.options[i].optclass
			var value = this.options[i].options[j].option_id
			var text = this.options[i].options[j].option

			this.options[i].text = text
			this.options[i].value = value
			this.options[i].open = false

			if (this.options[i].hasOwnProperty('id')) this.options[i].id = this.options[i].options[j].id
			if (type === 'STENCIL_TYPE') {
				if (text === 'Framework') {
					this.options[4].show = true
					this.options[3].show = false
				} else {
					this.options[3].show = true
					this.options[4].show = false
				}
			}

			if (type === 'STENCIL_SIDE') {
				if (value == 4 ) {
					if (stencilSideChange) this.options[1].value *= 2
					stencilSideChange = false
				} else {
					if (!stencilSideChange) this.options[1].value /= 2
					stencilSideChange = true
				}
			}
			e.stopPropagation()
		},
		validatePartNumber() {
			var that = this
			var $ipt = $('input[name="STENCIL_PART_NUMBER"]')
			$ipt.blur(function(event) {
				if (!$(this).val().trim().length) {
					$ipt.addClass('option-error')
				}
			})
			$ipt.keyup(function(event) {
				if ($(this).val().trim().length > 0) {
					$ipt.removeClass('option-error')
				} else {
					$ipt.addClass('option-error')
				}
				that.validate()
			})
		},
		validateQuantity() {
			var that = this
			var $ipt = $('input[name="STENCIL_QUANTITY"]')
			var qtyReg = /^[0-9]*[1-9][0-9]*$/
			$ipt.blur(function(event) {
				if (!$(this).val().trim().length) {
					$ipt.addClass('option-error')
				}
			})
			$ipt.keyup(function(event) {
				if (qtyReg.test($(this).val())) {
					$ipt.removeClass('option-error')
				} else {
					$ipt.addClass('option-error')
				}
				that.validate()
			})
		},
		validate() {
			var result = true
			if ($('#stencilForm').find('.option-error').length > 0) result = false
			// if (!$('[name="STENCIL_QUANTITY"]').val().trim().length) result = false
			if (!$('[name="STENCIL_PART_NUMBER"]').val().trim().length) result = false
			//if (!this.otherFiles.value) result = false
			if (result) {
				this.submitOk = true
			} else {
				this.submitOk = false
      }
			return result
		},
		submit() {
      if (!this.otherFiles.value){
        this.submitOk = false;
        $(".quote-upload-file").addClass('red-border')
        return false
      } 
			if (!this.validate() || this.submiting) return
			this.submiting = true
			var that = this
			var url = '/user/apiCheckLogin'
			$.get(url, function(res) {
				if (res.status) {
					that.submitSecondStep()
				}else{
					that.submiting = false
					if ($('#myModal').length>0) {
						$('#myModal').fadeOut(200, function() {
							$('#login-btn-top').trigger('click');
						})
					}else{
						$('#login-btn-top').trigger('click');
					}
				}
			})
		},
		submitSecondStep() {
			var that = this
			var url = '/cart/addStencil'
			var framework = this.options[2].text === 'Framework'
			if (framework) {
				$('input[name="STENCIL_FRAMEWORK_PRICES_ID"]').val(this.options[4].id)
				$('input[name="STENCIL_NON_FRAMEWORK_PRICES_ID"]').val('0')
			} else {
				$('input[name="STENCIL_FRAMEWORK_PRICES_ID"]').val('0')
				$('input[name="STENCIL_NON_FRAMEWORK_PRICES_ID"]').val(this.options[3].id)
			}
			var data = $('#stencilForm').serialize()
			$.post(url, data, function(res) {
				if (res.status) {
					$('#no-cart-message-box').trigger('click');
				}
				that.submiting = false
			})
    },
    uploadFile(e){
      if (!check_file($('input[name="download"]')[0])) return
      var that = this
      var el = e.target;
      var files = this.otherFiles;
      this.clearShow = false
      var _url = '/file/uploadStencil'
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
                    var loaded = evt.loaded;     //已经上传大小情况 
                    var tot = evt.total;      //附件总大小 
                    var per = Math.floor(100 * loaded / tot);  //已经上传的百分比 
                    files.process = per;
                    files.text = `(${files.process}%)uploading file...`;

                }, false);

                return xhr;
            }
          }
      })
      .done(function (res) {
          if (res.status == 1) {
              files.status = 1
              files.value = res.data
              files.text = res.info
              that.validate()
              $(".quote-upload-file").removeClass('red-border')
          } else {
            that.validate()
              files.status = 2
              files.value = ''
              files.text = res.info
          }
      })  
      .error(function (err) {  
          files.status = 2
          files.value = ''
          files.text = '服务器出错, 请稍后再试'
      })
    },
    removeOtherFile(){
      this.clearShow = true
      this.otherFiles.value = ''
      this.otherFiles.process = ''
      this.otherFiles.status = ''
      this.otherFiles.text = 'Upload Gerber File'
      this.validate()
    }
	}
}
var App = Vue.extend(Main)
var vm = new App({}).$mount('#stencilApp')

function processResponse(res) {
	var opId, opText;
	$.each(res.block1, function(i, option) {
		option.open = false
		option.show = true
		option.value = ''
		if (option.optclass === 'STENCIL_QUANTITY') {
			option.value = '1'
		}
		if (option.optclass === 'STENCIL_TYPE') {
			var op0 = option.options[0]
			var op1 = option.options[1]
			option.options[0] = op1
			option.options[1] = op0
		}
		if (option.optclass === 'STENCIL_FRAMEWORK_PRICES' || option.optclass === 'STENCIL_NON_FRAMEWORK_PRICES') {
			option.selectSmall = true
			option.id = 1
			if (option.optclass === 'STENCIL_FRAMEWORK_PRICES') {
				option.show = false
			}
			$.each(option.options, function(j, val) {
				opText = val.option.split('--')[0]
				opId = val.option.split('--')[1]
				val.id = val.option_id
				val.option_id = opId
				val.option = opText
			});
		}
		if (option.opttype == 'SelectBox') {
			option.value = option.options[0].option_id
			option.text = option.options[0].option
		}
	});
	return res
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
    alert('Sorry, only files in zip, rar formats are accepted.')
    $(this).parents(".quote-upload-file").find('input[type="file"]').val('')
    $(this).parents(".quote-upload-file").find('input[type="file"]').attr('title','')
    $(this).parents(".quote-upload-file").find('input[type="hidden"]').val('')
		return false
	}
	return true
}


function closeCartMessageModal(){
	$('#cart-message-box .close-reveal-modal').trigger('click');
}

fixModalText()
function fixModalText() {
	var $box = $('#cart-message-box')
	$box.find('.big-text').text('Laser Stencil successfully added to your shopping cart')
	$box.find('.cancel').text('< Continue to inquire')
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