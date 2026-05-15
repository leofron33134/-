        const mu0 = 4 * Math.PI * 1e-7;

        // для красивого вывода чисел
        function formatNumber(num) {
            if (num === 0) return '0';
            if (isNaN(num)) return 'Ошибка';
            if (!isFinite(num)) return '∞';
            
            // для очень маленьких и больших чисел используем научный формат
            if (Math.abs(num) < 0.001 || Math.abs(num) >= 10000) {
                const exp = Math.floor(Math.log10(Math.abs(num)));
                const mantissa = num / Math.pow(10, exp);
                // округляем мантиссу до 4 знаков
                const roundedMantissa = Math.round(mantissa * 10000) / 10000;
                return `${roundedMantissa} × 10${getSuperscript(exp)}`;
            } else {
                // для обычных чисел показываем с 6 знаками
                return num.toFixed(6).replace(/\.?0+$/, '');
            }
        }

        // для преобразования числа в верхний индекс
        function getSuperscript(exp) {
            const superscripts = {
                '-': '⁻',
                '0': '⁰',
                '1': '¹',
                '2': '²',
                '3': '³',
                '4': '⁴',
                '5': '⁵',
                '6': '⁶',
                '7': '⁷',
                '8': '⁸',
                '9': '⁹'
            };
            return exp.toString().split('').map(char => superscripts[char] || char).join('');
        }
        // для вычисления магнитного поля
        function calculateMagneticField() {

            const type = document.getElementById('fieldType').value;
            const I = parseFloat(document.getElementById('current').value);
            let B = 0;
            let formula = '';
            let note = '';

            if (type === 'wire') {
                const r = parseFloat(document.getElementById('distance').value);
                B = (mu0 * I) / (2 * Math.PI * r);
                formula = 'B = (μ₀ × I) / (2π × r)';
                note = `Для бесконечного прямого провода: B = (4π×10⁻⁷ × ${I}) / (2π × ${r}) = ${formatNumber(B)} Тл`;
            } 
            else if (type === 'loop') {
                const R = parseFloat(document.getElementById('radius').value);
                B = (mu0 * I) / (2 * R);
                formula = 'B = (μ₀ × I) / (2 × R)';
                note = `Для центра кругового витка: B = (4π×10⁻⁷ × ${I}) / (2 × ${R}) = ${formatNumber(B)} Тл`;
            }
            else if (type === 'solenoid') {
                const N = parseFloat(document.getElementById('turns').value);
                const L = parseFloat(document.getElementById('length').value);
                const n = N / L;
                B = mu0 * I * n;
                formula = 'B = μ₀ × I × (N/L)';
                note = `Для длинного соленоида: B = 4π×10⁻⁷ × ${I} × (${N}/${L}) = ${formatNumber(B)} Тл`;
            }

            document.getElementById('magneticFieldValue').innerHTML = `Индукция: <strong>${formatNumber(B)} Тл</strong>`;
            document.getElementById('magneticFormula').innerHTML = `Формула: <strong>${formula}</strong>`;
            document.getElementById('magneticNote').innerHTML = note;
            document.getElementById('magneticResult').style.display = 'block';
        }
        // сброс магнитного поля
        function resetMagneticField() {
            document.getElementById('current').value = '10';
            document.getElementById('distance').value = '0.1';
            document.getElementById('radius').value = '0.1';
            document.getElementById('turns').value = '100';
            document.getElementById('length').value = '0.5';
            document.getElementById('fieldType').value = 'wire';
            document.getElementById('magneticResult').style.display = 'none';
            updateFieldsVisibility();
        }
        // для вычисления сила
        function calculateLorentzForce() {

            const q = parseFloat(document.getElementById('charge').value);
            const v = parseFloat(document.getElementById('velocity').value);
            const B = parseFloat(document.getElementById('magneticFieldLorentz').value);
            const angleDeg = parseFloat(document.getElementById('angle').value);
            const m = parseFloat(document.getElementById('mass').value);
            
            // проверка на валидность
            if (isNaN(q) || isNaN(v) || isNaN(B) || isNaN(angleDeg) || isNaN(m)) {
                alert('Пожалуйста, заполните все поля корректными числами');
                return;
            }
            
            const angleRad = angleDeg * Math.PI / 180;
            
            // сила лоренца
            const F = Math.abs(q) * v * B * Math.sin(angleRad);
            const formula = 'F = |q| × v × B × sin(α)';
            
            // для вывода
            let components = '';
            let radiusText = '';
            let newtonText = '';
            let note = '';
            
            //  радиус через второй закон ньютона
            if (angleDeg === 0 || angleDeg === 180) {
                components = 'sin(0°) = 0 → сила не действует';
                note = 'При движении вдоль магнитного поля сила Лоренца равна нулю. Частица движется прямолинейно.';
                radiusText = 'Частица движется прямолинейно, радиус траектории не определён (стремится к бесконечности)';
                newtonText = 'Сила Лоренца отсутствует, поэтому второй закон Ньютона в виде F = m·v²/R неприменим';
                
            } else if (angleDeg === 90) {
                components = 'sin(90°) = 1 → максимальная сила';
                note = 'При движении перпендикулярно полю сила максимальна. Частица движется по окружности.';
                
                if (m > 0 && Math.abs(q) > 0 && B > 0 && v > 0) {
                    const R = (m * v) / (Math.abs(q) * B);
                    radiusText = `<strong>R = (m × v) / (|q| × B) = ${formatNumber(R)} м</strong>`;
                    
                    const centripetalForce = m * v * v / R;
                    newtonText = `F = m·v²/R = ${formatNumber(centripetalForce)} Н → ${Math.abs(F - centripetalForce) < 0.01 * F ? 'Совпадает с силой Лоренца' : 'Погрешность округления'}`;
                    
                    note += `<br>Радиус окружности: ${formatNumber(R)} м`;
                } else if (m === 0) {
                    radiusText = 'Невозможно: масса частицы равна нулю';
                    newtonText = 'Физически невозможно: частица с нулевой массой не существует';
                } else if (Math.abs(q) === 0) {
                    radiusText = 'Невозможно: заряд частицы равен нулю';
                    newtonText = 'При нулевом заряде сила Лоренца не действует';
                } else if (B === 0) {
                    radiusText = 'Невозможно: индукция поля равна нулю';
                    newtonText = 'При отсутствии поля движение прямолинейное';
                } else if (v === 0) {
                    radiusText = 'ℹЧастица неподвижна (v=0)';
                    newtonText = 'Неподвижная частица не испытывает силы Лоренца';
                }
                
            } else {
                const sinVal = Math.sin(angleRad);
                components = `sin(${angleDeg}°) = ${sinVal.toFixed(4)}`;
                note = `Сила меньше максимальной в ${(1/sinVal).toFixed(2)} раз. Траектория - спираль.`;
                
                if (m > 0 && Math.abs(q) > 0 && B > 0 && v > 0) {
                    const vPerp = v * Math.sin(angleRad);
                    const R_spiral = (m * vPerp) / (Math.abs(q) * B);
                    radiusText = `Радиус спирали: <strong>R = (m × v⊥) / (|q| × B) = ${formatNumber(R_spiral)} м</strong><br>
                                v⊥ = v·sinα = ${formatNumber(vPerp)} м/с (перпендикулярная составляющая)`;
                    
                    newtonText = `II закон Ньютона: F = m·v⊥²/R = ${formatNumber(m * vPerp * vPerp / R_spiral)} Н → совпадает с силой Лоренца`;
                } else if (m === 0) {
                    radiusText = 'Невозможно: масса частицы равна нулю';
                } else if (Math.abs(q) === 0) {
                    radiusText = 'Невозможно: заряд частицы равен нулю';
                } else {
                    radiusText = 'Невозможно: недостаточно данных';
                }
            }
            
            // вывод результатов
            document.getElementById('lorentzForceValue').innerHTML = `Сила Лоренца: <strong>${formatNumber(F)} Н</strong>`;
            document.getElementById('lorentzFormula').innerHTML = `Формула: <strong>${formula}</strong>`;
            document.getElementById('lorentzComponents').innerHTML = `Компоненты: <strong>${components}</strong>`;
            document.getElementById('lorentzRadius').innerHTML = `${radiusText}`;
            document.getElementById('lorentzNewton').innerHTML = `${newtonText}`;
            document.getElementById('lorentzNote').innerHTML = note;
            document.getElementById('lorentzResult').style.display = 'block';
        }
        // сброс силы
        function resetLorentzForce() {
            document.getElementById('charge').value = '1.6e-19';
            document.getElementById('velocity').value = '1000';
            document.getElementById('magneticFieldLorentz').value = '0.1';
            document.getElementById('angle').value = '90';
            document.getElementById('mass').value = '9.11e-31';
            document.getElementById('lorentzResult').style.display = 'none';
        }

        // скрыть/показать поля в зависимости от флага
        function updateFieldsVisibility() {
            const type = document.getElementById('fieldType').value;
            const distanceCol = document.getElementById('distance').closest('.form-col');
            const radiusCol = document.getElementById('radius').closest('.form-col');
            const turnsCol = document.getElementById('turns').closest('.form-col');
            const lengthCol = document.getElementById('length').closest('.form-col');
            
            radiusCol.style.display = 'none';
            turnsCol.style.display = 'none';
            lengthCol.style.display = 'none';
            distanceCol.style.display = 'block';
            
            if (type === 'wire') {
                distanceCol.style.display = 'block';
            } else if (type === 'loop') {
                distanceCol.style.display = 'none';
                radiusCol.style.display = 'block';
            } else if (type === 'solenoid') {
                distanceCol.style.display = 'none';
                turnsCol.style.display = 'block';
                lengthCol.style.display = 'block';
            }
        }

        // слежка за изменением флага
        
        document.getElementById('fieldType').addEventListener('change', updateFieldsVisibility);
        updateFieldsVisibility();