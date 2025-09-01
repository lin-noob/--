(function($){
	'use strict';
	/*
	 * @preserve jQuery colaSelect plugin v1.0.0
	 * @homepage https://github.com/EthanOrange/colaSelect
	 * (c) 2015, Ethan Cola.
	 */
	$.fn.colaSelect = function(options){
		var $this = $(this),s,m,d,j,_this,_v;
		var opts = $.extend({}, $.fn.colaSelect.defaults, options);

		var formatParent = function(){
			var id = s.i?'id="'+s.i+'"':'';
			var cl = s.c?''+s.c+' ':'';
			var markup_p = '';
		    $this.wrap('<div '+id+' class="'+cl+opts.clas+'">');
		    $this.after('<input type="hidden"/>');
		    $this.after('<div class="awasome-select-text">');
		    $this.after('<ul class="awasome-select-list">');
		    _this = $this.parent();
		    $this.remove();
		}

		var formatList = function(box,list){
			_v = s.v || opts.value;
			$.each(list, function(i) {
				if (_v) {
					if (list.eq(i).attr('data-value') == _v) {
						d = list.eq(i).html();
					};
				}else if(opts.defaultText){
					_v = '';
					d = opts.defaultText;
				}else{
					_v = list.eq(0).attr('data-value');
					d = list.eq(0).html();
				};
		    	var li = '<li data-value="'+list.eq(i).attr('data-value')+'" >'+list.eq(i).html()+'</li>';
		    	box.find('ul.awasome-select-list').append(li);
		    });
		    box.find('input[type="hidden"]').attr('name', s.n);
		}
		var selectFuc = function(p){
			p.click(function(e){
				if ($(this).find('ul').is(':hidden')) {
					$('.'+opts.clas).find('ul').hide();
			    	$(this).find('ul').show();
				}else{
			    	$(this).find('ul').hide();
				};
				e.stopPropagation();
			});
			p.find('li').hover(function(e){
				$(this).toggleClass('on');
				e.stopPropagation();
			});
			$(document).click(function(){
				$('.'+opts.clas).find('ul').hide();
			});
		}
		var clickFuc = function(p){
			var c = p.find('li');
			var ec = p.find('div.awasome-select-text');
			var ei = p.find('input[type="hidden"]')
			c.click(function(e){
				var txt = $(this).html();
				var val  = $(this).attr('data-value');
				var par = $(this).parent().siblings('input[type="hidden"]').attr('name');
				ec.html(txt);
				ei.val(val)
				$('.'+opts.clas).find('ul').hide();
				opts.onClick && opts.onClick(txt,val,par);
				e.stopPropagation();
			});
		}
		var defaultValue = function(e){
			e.siblings('input').val(_v);
			e.html(d);
		}
		var isGroup = function(){
			
		}
		return this.each(function() {
		    $this = $(this);
		    s = {
				n : $this.attr('data-name'),
				v : $this.attr('data-value'),
				i : $this.attr('id'),
				c : $this.attr('class'),
				h : $this.find('li'),
				g : $this.find(opts.group)
			}
		    var list = $this.find('li');
		    // build element specific options    
		    var o = opts,g = $this.find('optgroup'),l = $this.find('option');
		    formatParent();
		    formatList(_this,list);
		    var e = _this.find('div.awasome-select-text');
	    	selectFuc(_this);
	    	clickFuc(_this,e);
		    defaultValue(e);
	    });
	};
	$.fn.colaSelect.defaults = {
		arrow : '',// the arrow image
		value : false,// default selected
		group : false,// suport the group
		defaultText : false,// default show text(default value is null)
		clas  : 'awasome-select',// the select class
		//option click event
		onClick : false,
		//select hover event
		onHover : false
	};   
})(jQuery);